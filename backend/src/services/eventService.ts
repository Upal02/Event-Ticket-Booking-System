import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http.js";
import {
    CATEGORY_VALUES,
    EVENT_STATUS_VALUES,
    eventInclude,
    fromDateString,
    toEvent,
    toEventDetails,
    type CATEGORY_LABELS,
    type EVENT_STATUS_LABELS,
} from "../utils/mappers.js";

/**
 * Cities, public event browsing and admin event management, including
 * turning an approved vendor request into a live event.
 *
 * Inputs and outputs use display labels ("Concert", "Published"); the
 * *_VALUES maps from mappers.ts convert them to database enums.
 */

// Label types derived from the mapper constants, e.g. "Movie" | "Concert".
type CategoryLabel = (typeof CATEGORY_LABELS)[keyof typeof CATEGORY_LABELS];
type StatusLabel = (typeof EVENT_STATUS_LABELS)[keyof typeof EVENT_STATUS_LABELS];

// Terms attached to every event created by an admin or from a vendor request.
export const DEFAULT_TERMS = [
    "Tickets once booked cannot be exchanged.",
    "Please carry a valid photo ID to the venue.",
    "Entry is subject to venue security checks.",
    "The organiser reserves the right of admission.",
];

// ============================================
// CITIES
// ============================================

export const listCities = () =>
    prisma.city.findMany({ orderBy: { name: "asc" } });

// Resolves a city by name or alias (case-insensitive).
// Matching happens in memory because aliases are a string array; the city
// list is small. Unknown cities are rejected with 400.
export const findCityByName = async (name: string) => {
    const normalized = name.trim().toLowerCase();
    const cities = await listCities();

    const city = cities.find(
        (item) =>
            item.name.toLowerCase() === normalized ||
            item.aliases.some((alias) => alias.toLowerCase() === normalized),
    );

    if (!city) {
        throw new HttpError(400, `"${name}" is not a supported city.`);
    }

    return city;
};

// ============================================
// PUBLIC EVENTS
// ============================================

interface EventFilters {
    city?: string;
    category?: CategoryLabel;
    search?: string;
}

// Builds the Prisma filter step by step from the optional query params.
// Only PUBLISHED events are ever returned to the public.
export const listPublishedEvents = async (filters: EventFilters) => {
    const where: Prisma.EventWhereInput = { status: "PUBLISHED" };

    if (filters.city) {
        const city = await findCityByName(filters.city);
        where.venue = { cityId: city.id };
    }

    if (filters.category) {
        where.category = CATEGORY_VALUES[filters.category];
    }

    if (filters.search) {
        where.OR = [
            { title: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } },
            { venue: { name: { contains: filters.search, mode: "insensitive" } } },
        ];
    }

    const events = await prisma.event.findMany({
        where,
        include: eventInclude,
        orderBy: { date: "asc" },
    });

    return events.map(toEvent);
};

// Returns both the card-level event and the extra detail-page data
// (ticket categories, terms, venue info).
export const getPublishedEvent = async (eventId: string) => {
    const event = await prisma.event.findFirst({
        where: { id: eventId, status: "PUBLISHED" },
        include: eventInclude,
    });

    if (!event) {
        throw new HttpError(404, "Event not found or no longer available.");
    }

    return { event: toEvent(event), details: toEventDetails(event) };
};

// ============================================
// ADMIN EVENT MANAGEMENT
// ============================================

export interface AdminEventInput {
    title: string;
    category: CategoryLabel;
    image: string;
    description?: string;
    date: string;
    time: string;
    venue: string;
    city: string;
    price: number;
    status: StatusLabel;
}

const DEFAULT_CAPACITY = 200;

// Venues are unique per (name, city). An existing venue is reused unchanged
// (update: {}); a new one is created with the given details or defaults.
const upsertVenue = async (
    tx: Prisma.TransactionClient,
    name: string,
    cityId: string,
    extra?: Partial<Prisma.VenueUncheckedCreateInput>,
) =>
    tx.venue.upsert({
        where: { name_cityId: { name, cityId } },
        update: {},
        create: {
            name,
            cityId,
            address: extra?.address ?? `${name}`,
            capacity: extra?.capacity ?? DEFAULT_CAPACITY,
            type: extra?.type ?? "OTHER",
        },
    });

export const listAllEvents = async () => {
    const events = await prisma.event.findMany({
        include: eventInclude,
        orderBy: { date: "asc" },
    });

    return events.map(toEvent);
};

// Admin-created events are simpler than vendor requests: one price and a
// single "General Admission" category sized to the venue's capacity.
export const createAdminEvent = async (input: AdminEventInput) => {
    const city = await findCityByName(input.city);

    const event = await prisma.$transaction(async (tx) => {
        const venue = await upsertVenue(tx, input.venue.trim(), city.id);

        return tx.event.create({
            data: {
                title: input.title,
                category: CATEGORY_VALUES[input.category],
                image: input.image,
                description:
                    input.description || `${input.title} at ${venue.name}, ${city.name}.`,
                date: fromDateString(input.date),
                time: input.time,
                status: EVENT_STATUS_VALUES[input.status],
                termsAndConditions: DEFAULT_TERMS,
                venueId: venue.id,
                ticketCategories: {
                    create: {
                        name: "General Admission",
                        description: "Standard entry ticket.",
                        price: input.price,
                        totalQuantity: venue.capacity,
                        availableQuantity: venue.capacity,
                    },
                },
            },
            include: eventInclude,
        });
    });

    return toEvent(event);
};

export const updateAdminEvent = async (
    eventId: string,
    input: AdminEventInput,
) => {
    const existing = await prisma.event.findUnique({
        where: { id: eventId },
        include: { ticketCategories: { orderBy: { price: "asc" } } },
    });

    if (!existing) {
        throw new HttpError(404, "Event not found.");
    }

    const city = await findCityByName(input.city);

    const event = await prisma.$transaction(async (tx) => {
        const venue = await upsertVenue(tx, input.venue.trim(), city.id);

        // The form edits a single "from" price: shift every category so the
        // cheapest matches it, keeping relative pricing intact.
        const cheapest = existing.ticketCategories[0];
        const delta = cheapest ? input.price - cheapest.price : 0;

        if (delta !== 0) {
            for (const ticket of existing.ticketCategories) {
                await tx.ticketCategory.update({
                    where: { id: ticket.id },
                    data: { price: Math.max(0, ticket.price + delta) },
                });
            }
        }

        return tx.event.update({
            where: { id: eventId },
            data: {
                title: input.title,
                category: CATEGORY_VALUES[input.category],
                image: input.image || existing.image,
                ...(input.description ? { description: input.description } : {}),
                date: fromDateString(input.date),
                time: input.time,
                status: EVENT_STATUS_VALUES[input.status],
                venueId: venue.id,
            },
            include: eventInclude,
        });
    });

    return toEvent(event);
};

// Any update failure is reported as "not found" (the common cause is an
// unknown ID).
export const setEventStatus = async (eventId: string, status: StatusLabel) => {
    const event = await prisma.event
        .update({
            where: { id: eventId },
            data: { status: EVENT_STATUS_VALUES[status] },
            include: eventInclude,
        })
        .catch(() => {
            throw new HttpError(404, "Event not found.");
        });

    // Keep the vendor request's publication status aligned.
    if (event.requestId) {
        await prisma.eventRequest.update({
            where: { id: event.requestId },
            data: {
                publicationStatus:
                    status === "Published" ? "PUBLISHED" : "UNPUBLISHED",
            },
        });
    }

    return toEvent(event);
};

// Events with bookings are kept for records: they are cancelled instead.
export const deleteAdminEvent = async (eventId: string) => {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: { _count: { select: { bookings: true } } },
    });

    if (!event) {
        throw new HttpError(404, "Event not found.");
    }

    if (event._count.bookings > 0) {
        await prisma.event.update({
            where: { id: eventId },
            data: { status: "CANCELLED" },
        });
        return { deleted: false, deactivated: true };
    }

    await prisma.event.delete({ where: { id: eventId } });
    return { deleted: true, deactivated: false };
};

// ============================================
// PUBLISHING APPROVED VENDOR REQUESTS
// ============================================

// Publishes or unpublishes an approved vendor request.
//   - First publish: creates the Event from the request snapshot (venue,
//     ticket categories, dates) with status PUBLISHED.
//   - Later toggles: flip the existing event between PUBLISHED and DRAFT.
//   - Unpublishing a request that was never published only updates the
//     request's publicationStatus.
// The event reuses the request ID so the admin UI can match them.
export const setRequestPublication = async (
    requestId: string,
    publicationStatus: "Published" | "Unpublished",
) => {
    const request = await prisma.eventRequest.findUnique({
        where: { id: requestId },
        include: { event: true },
    });

    if (!request) {
        throw new HttpError(404, "Event request not found.");
    }

    if (request.status !== "APPROVED") {
        throw new HttpError(409, "Only approved requests can be published.");
    }

    const publish = publicationStatus === "Published";

    await prisma.$transaction(async (tx) => {
        if (request.event) {
            await tx.event.update({
                where: { id: request.event.id },
                data: { status: publish ? "PUBLISHED" : "DRAFT" },
            });
        } else if (publish) {
            const city = await findCityByName(request.cityName);
            const venue = await upsertVenue(tx, request.venueName, city.id, {
                address: request.venueAddress,
                capacity: request.capacity,
                type: request.venueType,
            });

            // ticketCategories is stored as JSON on the request, so it is
            // cast to its known shape before creating real category rows.
            const tickets = request.ticketCategories as unknown as {
                name: string;
                description?: string;
                price: number;
                quantity: number;
            }[];

            await tx.event.create({
                data: {
                    id: request.id,
                    requestId: request.id,
                    vendorId: request.vendorId,
                    title: request.title,
                    category: request.category,
                    description: request.description,
                    image: request.image,
                    date: request.date,
                    time: request.startTime,
                    endTime: request.endTime,
                    status: "PUBLISHED",
                    termsAndConditions: DEFAULT_TERMS,
                    venueId: venue.id,
                    ticketCategories: {
                        create: tickets.map((ticket) => ({
                            name: ticket.name,
                            description: ticket.description || null,
                            price: ticket.price,
                            totalQuantity: ticket.quantity,
                            availableQuantity: ticket.quantity,
                        })),
                    },
                },
            });
        }

        await tx.eventRequest.update({
            where: { id: requestId },
            data: { publicationStatus: publish ? "PUBLISHED" : "UNPUBLISHED" },
        });
    });

    const event = await prisma.event.findUnique({
        where: { id: requestId },
        include: eventInclude,
    });

    return event ? toEvent(event) : null;
};
