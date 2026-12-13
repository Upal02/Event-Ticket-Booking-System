import { randomBytes } from "node:crypto";

import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http.js";
import {
    bookingInclude,
    toBooking,
    toDateString,
} from "../utils/mappers.js";

const CONVENIENCE_FEE_RATE = 0.02;

const createReference = (prefix: string) =>
    `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

interface CreateBookingInput {
    eventId: string;
    tickets: { ticketCategoryId: string; quantity: number }[];
    contactName: string;
    contactEmail: string;
    contactPhone: string;
}

// Creates a PENDING booking. Prices come from the database, never the client.
// Inventory is only taken when the payment succeeds (see payForBooking).
export const createBooking = async (userId: string, input: CreateBookingInput) => {
    const event = await prisma.event.findFirst({
        where: { id: input.eventId, status: "PUBLISHED" },
        include: { ticketCategories: true },
    });

    if (!event) {
        throw new HttpError(404, "Event not found or no longer available.");
    }

    if (toDateString(event.date) < toDateString(new Date())) {
        throw new HttpError(409, "This event has already taken place.");
    }

    const items = input.tickets.map(({ ticketCategoryId, quantity }) => {
        const category = event.ticketCategories.find(
            (ticket) => ticket.id === ticketCategoryId,
        );

        if (!category) {
            throw new HttpError(400, "A selected ticket type does not belong to this event.");
        }

        if (category.availableQuantity < quantity) {
            throw new HttpError(
                409,
                `Only ${category.availableQuantity} "${category.name}" tickets are left.`,
            );
        }

        return {
            ticketCategoryId,
            ticketName: category.name,
            quantity,
            unitPrice: category.price,
            totalPrice: category.price * quantity,
        };
    });

    const subtotal = items.reduce((total, item) => total + item.totalPrice, 0);
    const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);

    const booking = await prisma.booking.create({
        data: {
            bookingReference: createReference("ES"),
            userId,
            eventId: event.id,
            ticketCount: items.reduce((total, item) => total + item.quantity, 0),
            subtotal,
            convenienceFee,
            totalAmount: subtotal + convenienceFee,
            contactName: input.contactName,
            contactEmail: input.contactEmail,
            contactPhone: input.contactPhone,
            items: { create: items },
        },
        include: bookingInclude,
    });

    return toBooking(booking);
};

// Simulated payment (no gateway). Success confirms the booking and takes
// inventory atomically; failure is recorded and the booking stays PENDING.
export const payForBooking = async (
    userId: string,
    bookingId: string,
    paymentMethod: string,
    simulateFailure: boolean,
) => {
    const booking = await prisma.booking.findFirst({
        where: { id: bookingId, userId },
        include: { items: true },
    });

    if (!booking) {
        throw new HttpError(404, "Booking not found.");
    }

    if (booking.status === "CONFIRMED") {
        throw new HttpError(409, "This booking has already been paid and confirmed.");
    }

    if (booking.status !== "PENDING") {
        throw new HttpError(409, "This booking can no longer be paid.");
    }

    const recordFailure = async (reason: string) => {
        await prisma.payment.create({
            data: {
                bookingId,
                amount: booking.totalAmount,
                method: paymentMethod,
                status: "FAILED",
                transactionRef: createReference("TXN"),
                failureReason: reason,
            },
        });
    };

    if (simulateFailure) {
        await recordFailure("Simulated payment failure (demo).");
        throw new HttpError(
            402,
            "Payment failed (simulated). Your booking is not confirmed — please try again.",
        );
    }

    try {
        await prisma.$transaction(async (tx) => {
            for (const item of booking.items) {
                // Conditional decrement: never oversells or goes negative.
                const updated = await tx.ticketCategory.updateMany({
                    where: {
                        id: item.ticketCategoryId,
                        availableQuantity: { gte: item.quantity },
                    },
                    data: { availableQuantity: { decrement: item.quantity } },
                });

                if (updated.count !== 1) {
                    throw new HttpError(
                        409,
                        `Sorry, "${item.ticketName}" tickets sold out before payment completed.`,
                    );
                }
            }

            // Guards against a double confirmation from concurrent requests.
            const confirmed = await tx.booking.updateMany({
                where: { id: bookingId, status: "PENDING" },
                data: { status: "CONFIRMED", confirmedAt: new Date() },
            });

            if (confirmed.count !== 1) {
                throw new HttpError(409, "This booking has already been processed.");
            }

            await tx.payment.create({
                data: {
                    bookingId,
                    amount: booking.totalAmount,
                    method: paymentMethod,
                    status: "SUCCESS",
                    transactionRef: createReference("TXN"),
                },
            });
        });
    } catch (error) {
        if (error instanceof HttpError && error.message.includes("sold out")) {
            await recordFailure(error.message);
        }
        throw error;
    }

    return getBookingForUser(userId, bookingId);
};

export const listBookingsForUser = async (userId: string) => {
    const bookings = await prisma.booking.findMany({
        where: { userId },
        include: bookingInclude,
        orderBy: { createdAt: "desc" },
    });

    return bookings.map(toBooking);
};

// Accepts the booking ID or reference; only the owner can read it.
export const getBookingForUser = async (userId: string, idOrReference: string) => {
    const isUuid = /^[0-9a-f-]{36}$/i.test(idOrReference);

    const booking = await prisma.booking.findFirst({
        where: {
            userId,
            ...(isUuid ? { id: idOrReference } : { bookingReference: idOrReference }),
        },
        include: bookingInclude,
    });

    if (!booking) {
        throw new HttpError(404, "Booking not found.");
    }

    return toBooking(booking);
};

// ============================================
// ADMIN
// ============================================

export const listAllBookings = async () => {
    const bookings = await prisma.booking.findMany({
        include: {
            ...bookingInclude,
            user: { select: { fullName: true, email: true, phone: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    return bookings.map(toBooking);
};

// Cancels a booking; confirmed tickets return to inventory and are refunded.
export const cancelBooking = async (bookingId: string) => {
    await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
            where: { id: bookingId },
            include: { items: true },
        });

        if (!booking) {
            throw new HttpError(404, "Booking not found.");
        }

        if (booking.status === "CANCELLED") {
            throw new HttpError(409, "This booking is already cancelled.");
        }

        const cancelled = await tx.booking.updateMany({
            where: { id: bookingId, status: booking.status },
            data: { status: "CANCELLED", cancelledAt: new Date() },
        });

        if (cancelled.count !== 1) {
            throw new HttpError(409, "This booking was modified. Please refresh.");
        }

        if (booking.status === "CONFIRMED" || booking.status === "COMPLETED") {
            for (const item of booking.items) {
                await tx.ticketCategory.update({
                    where: { id: item.ticketCategoryId },
                    data: { availableQuantity: { increment: item.quantity } },
                });
            }

            await tx.payment.updateMany({
                where: { bookingId, status: "SUCCESS" },
                data: { status: "REFUNDED" },
            });
        }
    });

    const booking = await prisma.booking.findUniqueOrThrow({
        where: { id: bookingId },
        include: {
            ...bookingInclude,
            user: { select: { fullName: true, email: true, phone: true } },
        },
    });

    return toBooking(booking);
};
