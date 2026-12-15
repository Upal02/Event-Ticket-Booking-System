import { Router } from "express";

import { authenticate, authorize, currentUserId } from "../middleware/authMiddleware.js";
import {
    getDashboardStats,
    getVendorDetails,
    listAllRequests,
    listCustomers,
    listVendors,
    reviewRequest,
    setAccountStatus,
} from "../services/adminService.js";
import { cancelBooking, listAllBookings } from "../services/bookingService.js";
import {
    createAdminEvent,
    deleteAdminEvent,
    listAllEvents,
    setEventStatus,
    setRequestPublication,
    updateAdminEvent,
} from "../services/eventService.js";
import {
    accountStatusSchema,
    adminEventSchema,
    eventStatusSchema,
    publicationSchema,
    reviewRequestSchema,
} from "../validators/domainValidators.js";
import { ok, param, validate } from "../utils/http.js";

/**
 * Admin API (/api/admin). Every route below requires an authenticated ADMIN.
 * Covers platform statistics, customer and vendor account management, the
 * event request review workflow, direct event management and bookings.
 */
const router = Router();

router.use(authenticate, authorize("ADMIN"));

// Dashboard and reports
router.get("/stats", async (_req, res) => {
    ok(res, { stats: await getDashboardStats() });
});

// Customers
// The role argument to setAccountStatus stops an admin from changing a
// vendor's status through the customer endpoint and vice versa.
router.get("/customers", async (_req, res) => {
    ok(res, { customers: await listCustomers() });
});

router.patch("/customers/:userId/status", validate(accountStatusSchema), async (req, res) => {
    ok(res, await setAccountStatus(param(req, "userId"), "CUSTOMER", req.body.status), "Customer status updated.");
});

// Vendors
router.get("/vendors", async (_req, res) => {
    ok(res, { vendors: await listVendors() });
});

router.get("/vendors/:userId", async (req, res) => {
    ok(res, await getVendorDetails(param(req, "userId")));
});

router.patch("/vendors/:userId/status", validate(accountStatusSchema), async (req, res) => {
    ok(res, await setAccountStatus(param(req, "userId"), "VENDOR", req.body.status), "Vendor status updated.");
});

// Event requests
// Workflow: a vendor submits a request (PENDING) -> an admin approves or
// rejects it via /review (approval alone does not create an event) -> the
// admin publishes an approved request via /publication, which creates the
// live event the first time and toggles it PUBLISHED/DRAFT afterwards.
router.get("/requests", async (_req, res) => {
    ok(res, { requests: await listAllRequests() });
});

router.patch("/requests/:requestId/review", validate(reviewRequestSchema), async (req, res) => {
    const request = await reviewRequest(
        param(req, "requestId"),
        currentUserId(req),
        req.body.decision,
        req.body.adminRemarks,
    );
    ok(res, { request }, `Request ${req.body.decision.toLowerCase()}.`);
});

router.patch("/requests/:requestId/publication", validate(publicationSchema), async (req, res) => {
    const event = await setRequestPublication(param(req, "requestId"), req.body.publicationStatus);
    ok(res, { event }, `Event ${req.body.publicationStatus.toLowerCase()}.`);
});

// Events
router.get("/events", async (_req, res) => {
    ok(res, { events: await listAllEvents() });
});

router.post("/events", validate(adminEventSchema), async (req, res) => {
    ok(res, { event: await createAdminEvent(req.body) }, "Event created.", 201);
});

router.put("/events/:eventId", validate(adminEventSchema), async (req, res) => {
    ok(res, { event: await updateAdminEvent(param(req, "eventId"), req.body) }, "Event updated.");
});

router.patch("/events/:eventId/status", validate(eventStatusSchema), async (req, res) => {
    ok(res, { event: await setEventStatus(param(req, "eventId"), req.body.status) }, "Event status updated.");
});

// Events with existing bookings are cancelled rather than deleted so that
// booking history stays intact; `deleted` in the result says which happened.
router.delete("/events/:eventId", async (req, res) => {
    const result = await deleteAdminEvent(param(req, "eventId"));
    ok(res, result, result.deleted ? "Event deleted." : "Event has bookings, so it was cancelled instead of deleted.");
});

// Bookings
router.get("/bookings", async (_req, res) => {
    ok(res, { bookings: await listAllBookings() });
});

router.patch("/bookings/:bookingId/cancel", async (req, res) => {
    ok(res, { booking: await cancelBooking(param(req, "bookingId")) }, "Booking cancelled and refunded.");
});

export default router;
