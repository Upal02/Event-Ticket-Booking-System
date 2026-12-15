import { Router } from "express";

import { authenticate, authorize, currentUserId } from "../middleware/authMiddleware.js";
import {
    addToWishlist,
    listWishlist,
    removeFromWishlist,
    updateCustomerProfile,
} from "../services/accountService.js";
import { getCurrentUser } from "../services/authService.js";
import {
    createBooking,
    getBookingForUser,
    listBookingsForUser,
    payForBooking,
} from "../services/bookingService.js";
import {
    createBookingSchema,
    customerProfileSchema,
    paymentSchema,
} from "../validators/domainValidators.js";
import { ok, param, validate } from "../utils/http.js";

/**
 * Customer API (/api/customer). Every route requires an authenticated
 * CUSTOMER and only ever reads or changes that customer's own data, because
 * the user ID always comes from the verified token (currentUserId).
 */
const router = Router();

router.use(authenticate, authorize("CUSTOMER"));

// Profile
router.get("/profile", async (req, res) => {
    ok(res, { user: await getCurrentUser(currentUserId(req)) });
});

router.put("/profile", validate(customerProfileSchema), async (req, res) => {
    ok(res, { user: await updateCustomerProfile(currentUserId(req), req.body) }, "Profile updated.");
});

// Bookings
// Booking is two calls: POST /bookings reserves seats as a PENDING booking,
// then POST /bookings/:id/pay confirms it.
router.get("/bookings", async (req, res) => {
    ok(res, { bookings: await listBookingsForUser(currentUserId(req)) });
});

router.get("/bookings/:bookingId", async (req, res) => {
    ok(res, { booking: await getBookingForUser(currentUserId(req), param(req, "bookingId")) });
});

router.post("/bookings", validate(createBookingSchema), async (req, res) => {
    ok(res, { booking: await createBooking(currentUserId(req), req.body) }, "Booking created. Complete the payment to confirm it.", 201);
});

// Simulated payment
// No real payment gateway is connected. simulateFailure lets the client
// (and tests) exercise the failed-payment path.
router.post("/bookings/:bookingId/pay", validate(paymentSchema), async (req, res) => {
    const booking = await payForBooking(
        currentUserId(req),
        param(req, "bookingId"),
        req.body.paymentMethod,
        req.body.simulateFailure,
    );
    ok(res, { booking }, "Payment successful. Your booking is confirmed.");
});

// Wishlist
// Add and remove both return the full updated list so the client can
// replace its copy in one step.
router.get("/wishlist", async (req, res) => {
    ok(res, { events: await listWishlist(currentUserId(req)) });
});

router.post("/wishlist/:eventId", async (req, res) => {
    ok(res, { events: await addToWishlist(currentUserId(req), param(req, "eventId")) }, "Added to wishlist.");
});

router.delete("/wishlist/:eventId", async (req, res) => {
    ok(res, { events: await removeFromWishlist(currentUserId(req), param(req, "eventId")) }, "Removed from wishlist.");
});

export default router;
