// Converts database records into the shapes used by the frontend types
// (frontend/src/types). Keep the two in sync.
//
// The database stores enums in UPPER_SNAKE_CASE (e.g. PRIVATE_EVENT) while
// the API and UI use readable labels (e.g. "Private Event"). The *_LABELS
// maps convert enum -> label for responses; the *_VALUES maps (built by
// inverting them) convert label -> enum for incoming requests.

import type {
    Booking,
    BookingItem,
    City,
    Event,
    EventRequest,
    Payment,
    TicketCategory,
    User,
    Venue,
    VendorProfile,
} from "../generated/prisma/client.js";

// Swaps keys and values, e.g. { MOVIE: "Movie" } -> { Movie: "MOVIE" }.
const invert = <K extends string, V extends string>(map: Record<K, V>) =>
    Object.fromEntries(
        Object.entries(map).map(([key, value]) => [value, key]),
    ) as Record<V, K>;

export const CATEGORY_LABELS = {
    MOVIE: "Movie",
    CONCERT: "Concert",
    PRIVATE_EVENT: "Private Event",
} as const;

export const EVENT_STATUS_LABELS = {
    PUBLISHED: "Published",
    DRAFT: "Draft",
    CANCELLED: "Cancelled",
} as const;

export const REQUEST_STATUS_LABELS = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
} as const;

export const PUBLICATION_LABELS = {
    NOT_PUBLISHED: "Not Published",
    PUBLISHED: "Published",
    UNPUBLISHED: "Unpublished",
} as const;

export const VENUE_TYPE_LABELS = {
    STADIUM: "Stadium",
    ARENA: "Arena",
    AUDITORIUM: "Auditorium",
    CONVENTION_CENTRE: "Convention Centre",
    OPEN_AIR: "Open Air",
    THEATRE: "Theatre",
    OTHER: "Other",
} as const;

export const ACCOUNT_STATUS_LABELS = {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    SUSPENDED: "Suspended",
} as const;

// Payment labels stay upper case to match the frontend's payment status
// type; a successful payment is shown as "PAID".
export const PAYMENT_STATUS_LABELS = {
    PENDING: "PENDING",
    SUCCESS: "PAID",
    FAILED: "FAILED",
    REFUNDED: "REFUNDED",
} as const;

export const CATEGORY_VALUES = invert(CATEGORY_LABELS);
export const EVENT_STATUS_VALUES = invert(EVENT_STATUS_LABELS);
export const PUBLICATION_VALUES = invert(PUBLICATION_LABELS);
export const VENUE_TYPE_VALUES = invert(VENUE_TYPE_LABELS);
export const ACCOUNT_STATUS_VALUES = invert(ACCOUNT_STATUS_LABELS);

// Dates are stored as @db.Date (UTC midnight) and exchanged as YYYY-MM-DD.
export const toDateString = (date: Date): string =>
    date.toISOString().slice(0, 10);

export const fromDateString = (value: string): Date =>
    new Date(`${value}T00:00:00.000Z`);

// ============================================
// USERS
// ============================================

// Safe user shape for auth responses: never includes the password hash.
export const toAuthUser = (
    user: User & { vendorProfile?: VendorProfile | null },
) => ({
    id: user.id,
    fullName: user.fullName,
    email: user.email ?? "",
    phone: user.phone ?? "",
    username: user.username,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    vendorProfile: user.vendorProfile
        ? {
              businessName: user.vendorProfile.businessName,
              businessDescription: user.vendorProfile.businessDescription,
          }
        : null,
});

// Flattens User + VendorProfile into the single vendor object the vendor
// and admin screens use.
export const toVendorProfile = (
    user: User & { vendorProfile: VendorProfile | null },
) => ({
    id: user.id,
    ownerName: user.fullName,
    businessName: user.vendorProfile?.businessName ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    businessDescription: user.vendorProfile?.businessDescription ?? undefined,
    registeredAt: user.createdAt.toISOString(),
    status: ACCOUNT_STATUS_LABELS[user.status],
});

// ============================================
// EVENTS
// ============================================

export type EventWithRelations = Event & {
    venue: Venue & { city: City };
    ticketCategories: TicketCategory[];
};

// Prisma `include` that loads everything toEvent/toEventDetails need.
// Categories are sorted cheapest first.
export const eventInclude = {
    venue: { include: { city: true } },
    ticketCategories: { orderBy: { price: "asc" as const } },
};

// Card-level event shape. `price` is the "from" price (cheapest category)
// and `availableTickets` is the total left across all categories.
export const toEvent = (event: EventWithRelations) => ({
    id: event.id,
    title: event.title,
    category: CATEGORY_LABELS[event.category],
    image: event.image,
    date: toDateString(event.date),
    time: event.time,
    venue: event.venue.name,
    city: event.venue.city.name,
    price: event.ticketCategories.length
        ? Math.min(...event.ticketCategories.map((ticket) => ticket.price))
        : 0,
    status: EVENT_STATUS_LABELS[event.status],
    vendorId: event.vendorId,
    requestId: event.requestId,
    availableTickets: event.ticketCategories.reduce(
        (total, ticket) => total + ticket.availableQuantity,
        0,
    ),
});

export const toEventDetails = (event: EventWithRelations) => ({
    eventId: event.id,
    description: event.description,
    address: event.venue.address,
    termsAndConditions: event.termsAndConditions,
    ticketCategories: event.ticketCategories.map((ticket) => ({
        id: ticket.id,
        name: ticket.name,
        description: ticket.description ?? "",
        price: ticket.price,
        availableQuantity: ticket.availableQuantity,
    })),
});

// ============================================
// EVENT REQUESTS
// ============================================

// Shape of each entry in EventRequest.ticketCategories (a JSON column).
export interface RequestTicketCategory {
    id: string;
    name: string;
    description?: string;
    price: number;
    quantity: number;
}

// Regroups the request's flat venue columns into a nested `venue` object,
// matching the vendor request form on the frontend.
export const toEventRequest = (request: EventRequest) => ({
    id: request.id,
    vendorId: request.vendorId,
    title: request.title,
    category: CATEGORY_LABELS[request.category],
    description: request.description,
    image: request.image,
    imageFileName: request.imageFileName ?? undefined,
    date: toDateString(request.date),
    startTime: request.startTime,
    endTime: request.endTime,
    venue: {
        venueName: request.venueName,
        venueType: VENUE_TYPE_LABELS[request.venueType],
        city: request.cityName,
        address: request.venueAddress,
        capacity: request.capacity,
    },
    ticketCategories:
        request.ticketCategories as unknown as RequestTicketCategory[],
    status: REQUEST_STATUS_LABELS[request.status],
    publicationStatus: PUBLICATION_LABELS[request.publicationStatus],
    submittedAt: request.submittedAt.toISOString(),
    reviewedAt: request.reviewedAt?.toISOString(),
    adminRemarks: request.adminRemarks ?? undefined,
});

// ============================================
// BOOKINGS
// ============================================

export type BookingWithRelations = Booking & {
    items: BookingItem[];
    payments: Payment[];
    event: Event & { venue: Venue & { city: City } };
    user?: Pick<User, "fullName" | "email" | "phone">;
};

export const bookingInclude = {
    items: true,
    payments: { orderBy: { createdAt: "desc" as const } },
    event: { include: { venue: { include: { city: true } } } },
};

export const toBooking = (booking: BookingWithRelations) => {
    // Payments are loaded newest first (bookingInclude), so [0] reflects the
    // most recent attempt, e.g. FAILED followed by a successful retry.
    const latestPayment = booking.payments[0];

    // A confirmed booking whose event date has passed is shown as completed.
    const isPast = toDateString(booking.event.date) < toDateString(new Date());
    const status =
        booking.status === "CONFIRMED" && isPast ? "COMPLETED" : booking.status;

    return {
        id: booking.id,
        userId: booking.userId,
        eventId: booking.eventId,
        eventName: booking.event.title,
        category: CATEGORY_LABELS[booking.event.category],
        image: booking.event.image,
        venue: booking.event.venue.name,
        city: booking.event.venue.city.name,
        eventDate: toDateString(booking.event.date),
        eventTime: booking.event.time,
        bookingDate: booking.createdAt.toISOString(),
        ticketCount: booking.ticketCount,
        subtotal: booking.subtotal,
        convenienceFee: booking.convenienceFee,
        totalAmount: booking.totalAmount,
        bookingStatus: status,
        bookingReference: booking.bookingReference,
        ticketItems: booking.items.map((item) => ({
            ticketCategoryId: item.ticketCategoryId,
            ticketName: item.ticketName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
        })),
        paymentMethod: latestPayment?.method,
        paymentStatus: latestPayment
            ? PAYMENT_STATUS_LABELS[latestPayment.status]
            : "PENDING",
        // `user` is only loaded for admin listings; otherwise fall back to
        // the contact details entered at checkout.
        customerName: booking.user?.fullName ?? booking.contactName,
        customerEmail: booking.user?.email ?? booking.contactEmail,
    };
};
