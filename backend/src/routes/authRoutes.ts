/**
 * Authentication API (/api/auth).
 *
 * Sign-up is a two-step flow: POST /register stores the details as a pending
 * registration and issues an OTP, then POST /verify-otp creates the real
 * account and returns a JWT. Admin accounts are never created here; see
 * scripts/createAdmin.ts.
 */
import { Router } from "express";

import {
    loginSchema,
    registerSchema,
    verifyOtpSchema,
} from "../validators/authValidator.js";
import {
    loginController,
    logoutController,
    meController,
    registerController,
    verifyOtpController,
} from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { validate } from "../utils/http.js";

const router = Router();

// Public registration is limited to customers and vendors.
router.post("/register", validate(registerSchema), registerController);
router.post("/verify-otp", validate(verifyOtpSchema), verifyOtpController);

// Customer, vendor and admin login.
router.post("/login", validate(loginSchema), loginController);

// Session endpoints work for any authenticated role.
router.get("/me", authenticate, meController);
router.post("/logout", authenticate, logoutController);

export default router;
