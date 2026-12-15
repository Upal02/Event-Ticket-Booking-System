import { prisma } from "../config/database.js";
import type { UserRole } from "../generated/prisma/client.js";
import { HttpError } from "../utils/http.js";
import {
    ACCOUNT_STATUS_LABELS,
    ACCOUNT_STATUS_VALUES,
    toEventRequest,
    toVendorProfile,
} from "../utils/mappers.js";

/**
 * Admin-only queries and actions: customer and vendor listings, account
 * activation, event request review and dashboard statistics. Results are
 * passed through the mappers so the frontend receives display labels
 * (e.g. "Active") rather than raw database enums (e.g. ACTIVE).
 */

type AccountStatusLabel =
    (typeof ACCOUNT_STATUS_LABELS)[keyof typeof ACCOUNT_STATUS_LABELS];

// ============================================
// CUSTOMERS
// ============================================

// Booking totals count only paid bookings (CONFIRMED or COMPLETED), so
// abandoned PENDING and CANCELLED bookings do not inflate spend.
export const listCustomers = async () => {
    const customers = await prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { createdAt: "desc" },
        include: {
            bookings: {
                where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
                select: { totalAmount: true },
            },
        },
    });

    return customers.map((customer) => ({
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email ?? "",
        phone: customer.phone ?? "",
        createdAt: customer.createdAt.toISOString(),
        status: ACCOUNT_STATUS_LABELS[customer.status],
        totalBookings: customer.bookings.length,
        totalSpent: customer.bookings.reduce(
            (total, booking) => total + booking.totalAmount,
            0,
        ),
    }));
};

// ============================================
// VENDORS
// ============================================

export const listVendors = async () => {
    const vendors = await prisma.user.findMany({
        where: { role: "VENDOR" },
        orderBy: { createdAt: "desc" },
        include: {
            vendorProfile: true,
            _count: { select: { eventRequests: true, vendorEvents: true } },
        },
    });

    return vendors.map((vendor) => ({
        ...toVendorProfile(vendor),
        totalRequests: vendor._count.eventRequests,
        totalEvents: vendor._count.vendorEvents,
    }));
};

export const getVendorDetails = async (vendorId: string) => {
    const vendor = await prisma.user.findFirst({
        where: { id: vendorId, role: "VENDOR" },
        include: {
            vendorProfile: true,
            eventRequests: { orderBy: { submittedAt: "desc" } },
        },
    });

    if (!vendor) {
        throw new HttpError(404, "Vendor not found.");
    }

    return {
        profile: toVendorProfile(vendor),
        requests: vendor.eventRequests.map(toEventRequest),
    };
};

// Activates/deactivates a customer or vendor. Admin accounts are not managed here.
export const setAccountStatus = async (
    userId: string,
    role: UserRole,
    status: AccountStatusLabel,
) => {
    const user = await prisma.user.findFirst({ where: { id: userId, role } });

    if (!user) {
        throw new HttpError(404, `${role === "VENDOR" ? "Vendor" : "Customer"} not found.`);
    }

    const updated = await prisma.user.update({
        where: { id: userId },
        data: { status: ACCOUNT_STATUS_VALUES[status] },
    });

    return { id: updated.id, status: ACCOUNT_STATUS_LABELS[updated.status] };
};

// ============================================
// EVENT REQUESTS
// ============================================

export const listAllRequests = async () => {
    const requests = await prisma.eventRequest.findMany({
        orderBy: { submittedAt: "desc" },
    });

    return requests.map(toEventRequest);
};

// Approval does not publish: the admin publishes from Event Management.
// updateMany with status PENDING in the filter makes the review a one-time
// action, even if two admins submit at the same moment. When nothing is
// updated, the follow-up count tells "already reviewed" (409) apart from
// "does not exist" (404).
export const reviewRequest = async (
    requestId: string,
    adminId: string,
    decision: "Approved" | "Rejected",
    adminRemarks?: string,
) => {
    const updated = await prisma.eventRequest.updateMany({
        where: { id: requestId, status: "PENDING" },
        data: {
            status: decision === "Approved" ? "APPROVED" : "REJECTED",
            publicationStatus: "NOT_PUBLISHED",
            adminRemarks: adminRemarks || null,
            reviewedAt: new Date(),
            reviewedById: adminId,
        },
    });

    if (updated.count !== 1) {
        const exists = await prisma.eventRequest.count({ where: { id: requestId } });
        throw new HttpError(
            exists ? 409 : 404,
            exists ? "This request has already been reviewed." : "Event request not found.",
        );
    }

    return toEventRequest(
        await prisma.eventRequest.findUniqueOrThrow({ where: { id: requestId } }),
    );
};

// ============================================
// DASHBOARD AND REPORTS
// ============================================

// Aggregates run in parallel. Revenue and tickets sold only include paid
// bookings; totalBookings includes every status.
export const getDashboardStats = async () => {
    const [
        totalCustomers,
        totalVendors,
        totalEvents,
        publishedEvents,
        bookings,
        requests,
    ] = await Promise.all([
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.user.count({ where: { role: "VENDOR" } }),
        prisma.event.count(),
        prisma.event.count({ where: { status: "PUBLISHED" } }),
        prisma.booking.groupBy({
            by: ["status"],
            _count: true,
            _sum: { totalAmount: true, ticketCount: true },
        }),
        prisma.eventRequest.groupBy({ by: ["status"], _count: true }),
    ]);

    const paid = bookings.filter((row) =>
        ["CONFIRMED", "COMPLETED"].includes(row.status),
    );

    return {
        totalCustomers,
        totalVendors,
        totalEvents,
        publishedEvents,
        totalBookings: bookings.reduce((total, row) => total + row._count, 0),
        confirmedBookings: paid.reduce((total, row) => total + row._count, 0),
        ticketsSold: paid.reduce((total, row) => total + (row._sum.ticketCount ?? 0), 0),
        totalRevenue: paid.reduce((total, row) => total + (row._sum.totalAmount ?? 0), 0),
        pendingRequests: requests.find((row) => row.status === "PENDING")?._count ?? 0,
        approvedRequests: requests.find((row) => row.status === "APPROVED")?._count ?? 0,
        rejectedRequests: requests.find((row) => row.status === "REJECTED")?._count ?? 0,
    };
};
