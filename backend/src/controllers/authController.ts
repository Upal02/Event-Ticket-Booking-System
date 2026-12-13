
import type { Request, Response } from "express";

import {
    getCurrentUser,
    loginUser,
    startRegistration,
    verifyRegistrationOtp,
} from "../services/authService.js";
import { currentUserId } from "../middleware/authMiddleware.js";
import { ok } from "../utils/http.js";

// Step 1 of sign-up: details are held until the OTP is verified.
export const registerController = async (req: Request, res: Response) => {
    const result = await startRegistration(req.body);
    ok(res, result, "Registration details accepted. Enter the OTP to verify your account.", 202);
};

// Step 2 of sign-up: creates the account and returns a session.
export const verifyOtpController = async (req: Request, res: Response) => {
    const result = await verifyRegistrationOtp(req.body.registrationId, req.body.otp);
    ok(res, result, "Account verified successfully.", 201);
};

// Login for customers, vendors and administrators.
export const loginController = async (req: Request, res: Response) => {
    const result = await loginUser(req.body);
    ok(res, result, "Login successful.");
};

// Session restoration.
export const meController = async (req: Request, res: Response) => {
    ok(res, { user: await getCurrentUser(currentUserId(req)) });
};

// JWTs are stateless: the client discards the token.
export const logoutController = (_req: Request, res: Response) => {
    ok(res, null, "Logged out successfully.");
};
