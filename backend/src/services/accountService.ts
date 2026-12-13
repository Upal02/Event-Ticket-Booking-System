// Customer and vendor self-service: profiles, wishlist, event requests.

import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http.js";
import {
    CATEGORY_VALUES,
    VENUE_TYPE_VALUES,
    eventInclude,
    fromDateString,
    toAuthUser,
    toEvent,
    toEventRequest,
    toVendorProfile,
    type CATEGORY_LABELS,
    type VENUE_TYPE_LABELS,
} from "../utils/mappers.js";
import { findCityByName } from "./eventService.js";

const assertUniqueContact = async (
    userId: string,
    contact: { email?: string; phone?: string },
) => {
    const clash = await prisma.user.findFirst({
        where: {
            id: { not: userId },
            OR: [
                ...(contact.email ? [{ email: contact.email }] : []),
                ...(contact.phone ? [{ phone: contact.phone }] : []),
            ],
        },
        select: { id: true },
    });

    if (clash) {
        throw new HttpError(409, "This email or phone is already used by another account.");
    }
};

// ============================================
// CUSTOMER
// ============================================

export const updateCustomerProfile = async (
    userId: string,
    input: { fullName: string; email: string; phone: string },
) => {
    await assertUniqueContact(userId, input);

    const user = await prisma.user.update({
        where: { id: userId },
        data: input,
        include: { vendorProfile: true },
    });

    return toAuthUser(user);
};

export const listWishlist = async (userId: string) => {
    const items = await prisma.wishlistItem.findMany({
        where: { userId },
        include: { event: { include: eventInclude } },
        orderBy: { createdAt: "desc" },
    });

    return items.map((item) => toEvent(item.event));
};

export const addToWishlist = async (userId: string, eventId: string) => {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: { id: true },
    });

    if (!event) {
        throw new HttpError(404, "Event not found.");
    }

    await prisma.wishlistItem.upsert({
        where: { userId_eventId: { userId, eventId } },
        update: {},
        create: { userId, eventId },
    });

    return listWishlist(userId);
};

export const removeFromWishlist = async (userId: string, eventId: string) => {
    await prisma.wishlistItem.deleteMany({ where: { userId, eventId } });
    return listWishlist(userId);
};

// ============================================
// VENDOR
// ============================================

const getVendorUser = async (vendorId: string) => {
    const user = await prisma.user.findFirst({
        where: { id: vendorId, role: "VENDOR" },
        include: { vendorProfile: true },
    });

    if (!user) {
        throw new HttpError(404, "Vendor not found.");
    }

    return user;
};

export const getVendorProfile = async (vendorId: string) =>
    toVendorProfile(await getVendorUser(vendorId));

export const updateVendorProfile = async (
    vendorId: string,
    input: {
        ownerName: string;
        businessName: string;
        phone: string;
        businessDescription?: string;
    },
) => {
    await assertUniqueContact(vendorId, { phone: input.phone });

    const user = await prisma.user.update({
        where: { id: vendorId },
        data: {
            fullName: input.ownerName,
            phone: input.phone,
            vendorProfile: {
                upsert: {
                    create: {
                        businessName: input.businessName,
                        businessDescription: input.businessDescription || null,
                    },
                    update: {
                        businessName: input.businessName,
                        businessDescription: input.businessDescription || null,
                    },
                },
            },
        },
        include: { vendorProfile: true },
    });

    return toVendorProfile(user);
};

export interface EventRequestInput {
    title: string;
    category: (typeof CATEGORY_LABELS)[keyof typeof CATEGORY_LABELS];
    description: string;
    image: string;
    imageFileName?: string;
    date: string;
    startTime: string;
    endTime: string;
    venue: {
        venueName: string;
        venueType: (typeof VENUE_TYPE_LABELS)[keyof typeof VENUE_TYPE_LABELS];
        city: string;
        address: string;
        capacity: number;
    };
    ticketCategories: {
        id: string;
        name: string;
        description?: string;
        price: number;
        quantity: number;
    }[];
}

export const submitEventRequest = async (
    vendorId: string,
    input: EventRequestInput,
) => {
    if (input.date < new Date().toISOString().slice(0, 10)) {
        throw new HttpError(400, "The event date cannot be in the past.");
    }

    const totalTickets = input.ticketCategories.reduce(
        (total, ticket) => total + ticket.quantity,
        0,
    );

    if (totalTickets > input.venue.capacity) {
        throw new HttpError(400, "Total tickets cannot exceed the venue capacity.");
    }

    const city = await findCityByName(input.venue.city);

    const request = await prisma.eventRequest.create({
        data: {
            vendorId,
            title: input.title,
            category: CATEGORY_VALUES[input.category],
            description: input.description,
            image: input.image,
            imageFileName: input.imageFileName || null,
            date: fromDateString(input.date),
            startTime: input.startTime,
            endTime: input.endTime,
            venueName: input.venue.venueName,
            venueType: VENUE_TYPE_VALUES[input.venue.venueType],
            cityName: city.name,
            venueAddress: input.venue.address,
            capacity: input.venue.capacity,
            ticketCategories: input.ticketCategories.map((ticket) => ({
                ...ticket,
                description: ticket.description ?? "",
            })),
        },
    });

    return toEventRequest(request);
};

export const listVendorRequests = async (vendorId: string) => {
    const requests = await prisma.eventRequest.findMany({
        where: { vendorId },
        orderBy: { submittedAt: "desc" },
    });

    return requests.map(toEventRequest);
};

export const getVendorRequest = async (vendorId: string, requestId: string) => {
    const request = await prisma.eventRequest.findFirst({
        where: { id: requestId, vendorId },
    });

    if (!request) {
        throw new HttpError(404, "Event request not found.");
    }

    return toEventRequest(request);
};

// Per-event sales for a vendor's published events (keyed by event/request ID).
export const getVendorEventStats = async (vendorId: string) => {
    const events = await prisma.event.findMany({
        where: { vendorId },
        select: {
            id: true,
            bookings: {
                where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
                select: { userId: true, ticketCount: true },
            },
        },
    });

    return events.map((event) => ({
        eventId: event.id,
        totalCustomers: new Set(event.bookings.map((booking) => booking.userId)).size,
        ticketsSold: event.bookings.reduce(
            (total, booking) => total + booking.ticketCount,
            0,
        ),
    }));
};

export const getVendorDashboard = async (vendorId: string) => {
    const [requests, eventStats] = await Promise.all([
        prisma.eventRequest.groupBy({
            by: ["status"],
            where: { vendorId },
            _count: true,
        }),
        getVendorEventStats(vendorId),
    ]);

    const count = (status: string) =>
        requests.find((row) => row.status === status)?._count ?? 0;

    return {
        stats: {
            totalRequests: requests.reduce((total, row) => total + row._count, 0),
            pendingRequests: count("PENDING"),
            approvedEvents: count("APPROVED"),
            rejectedRequests: count("REJECTED"),
            totalCustomers: eventStats.reduce(
                (total, stat) => total + stat.totalCustomers,
                0,
            ),
        },
        eventStats,
    };
};
