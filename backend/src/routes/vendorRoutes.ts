import { Router } from "express";

import { authenticate, authorize, currentUserId } from "../middleware/authMiddleware.js";
import {
    getVendorDashboard,
    getVendorProfile,
    getVendorRequest,
    listVendorRequests,
    submitEventRequest,
    updateVendorProfile,
} from "../services/accountService.js";
import { eventRequestSchema, vendorProfileSchema } from "../validators/domainValidators.js";
import { ok, param, validate } from "../utils/http.js";

/**
 * Vendor API (/api/vendor). Every route requires an authenticated VENDOR.
 * Vendors do not create events directly: they submit event requests, which
 * an admin reviews (see adminRoutes). Request lookups are scoped to the
 * calling vendor, so one vendor cannot read another's submissions.
 */
const router = Router();

router.use(authenticate, authorize("VENDOR"));

router.get("/profile", async (req, res) => {
    ok(res, { profile: await getVendorProfile(currentUserId(req)) });
});

router.put("/profile", validate(vendorProfileSchema), async (req, res) => {
    ok(res, { profile: await updateVendorProfile(currentUserId(req), req.body) }, "Profile updated.");
});

router.get("/dashboard", async (req, res) => {
    ok(res, await getVendorDashboard(currentUserId(req)));
});

router.get("/requests", async (req, res) => {
    ok(res, { requests: await listVendorRequests(currentUserId(req)) });
});

router.get("/requests/:requestId", async (req, res) => {
    ok(res, { request: await getVendorRequest(currentUserId(req), param(req, "requestId")) });
});

router.post("/requests", validate(eventRequestSchema), async (req, res) => {
    ok(res, { request: await submitEventRequest(currentUserId(req), req.body) }, "Event request submitted for review.", 201);
});

export default router;
