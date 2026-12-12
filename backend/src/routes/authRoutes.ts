
import { Router } from "express";
import type { Request, Response, NextFunction } from "express";

import {
    registerSchema,
    loginSchema,
} from "../validators/authValidator.js";

import {
    registerController,
    loginController,
} from "../controllers/authController.js";

const router = Router();

// Reusable middleware for validating request bodies.
const validateRequest = (
    schema: typeof registerSchema | typeof loginSchema
) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
        });

        if (error) {
            res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: error.details.map((detail) => detail.message),
            });
            return;
        }

        req.body = value;
        next();
    };
};

// Customer and vendor registration.
router.post(
    "/register",
    validateRequest(registerSchema),
    registerController
);

// Customer and vendor login.
router.post(
    "/login",
    validateRequest(loginSchema),
    loginController
);

export default router;
