import { randomBytes } from "node:crypto";

import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http.js";
import {
    bookingInclude,
    toBooking,
    toDateString,
} from "../utils/mappers.js";

/**
 * Booking lifecycle and simulated payments.
 *
 *   createBooking  -> booking is PENDING, no seats taken yet
 *   payForBooking  -> on success: seats taken, booking CONFIRMED, payment SUCCESS
 *                     on failure: payment FAILED recorded, booking stays PENDING
 *   cancelBooking  -> booking CANCELLED; paid seats returned, payment REFUNDED
 *
 * Amounts are stored as whole rupees (integers).
 */

// 2% of the ticket subtotal, rounded to the nearest rupee.
const CONVENIENCE_FEE_RATE = 0.02;

// Human-readable unique reference, e.g. ES-LZ3K9Q-A1B2C3 (timestamp in
// base 36 plus 3 random bytes). Used for booking and transaction IDs.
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

    // YYYY-MM-DD strings compare correctly as plain strings.
    if (toDateString(event.date) < toDateString(new Date())) {
        throw new HttpError(409, "This event has already taken place.");
    }

    // Build line items from the event's own ticket categories. This early
    // availability check gives a friendly error; the authoritative check is
    // the conditional decrement in payForBooking.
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

    // The booking lookup above is scoped to userId, so customers can only
    // pay for their own bookings.
    if (booking.status === "CONFIRMED") {
        throw new HttpError(409, "This booking has already been paid and confirmed.");
    }

    if (booking.status !== "PENDING") {
        throw new HttpError(409, "This booking can no longer be paid.");
    }

    // Failed attempts are written outside the transaction so they are kept
    // even when the transaction rolls back.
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

    // All-or-nothing: if any ticket type has run out, no inventory is taken,
    // the booking stays PENDING and no SUCCESS payment is written.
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
        // A sell-out is a failed payment attempt from the customer's view, so
        // it is recorded; other errors (e.g. double confirmation) are not.
        if (error instanceof HttpError && error.message.includes("sold out")) {
            await recordFailure(error.message);
        }
        throw error;
    }

    return getBookingForUser(userId, bookingId);
};

// Booking history for the customer dashboard, newest first.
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

// Every booking on the platform, with the customer's contact details
// attached for the admin bookings table.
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

        // Optimistic check: only cancel if the status is still what we read,
        // so a concurrent payment or cancellation is not overwritten.
        const cancelled = await tx.booking.updateMany({
            where: { id: bookingId, status: booking.status },
            data: { status: "CANCELLED", cancelledAt: new Date() },
        });

        if (cancelled.count !== 1) {
            throw new HttpError(409, "This booking was modified. Please refresh.");
        }

        // PENDING bookings never took inventory, so only paid bookings
        // release seats and get a refund.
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
