
import type { Request, Response, NextFunction } from "express";
import {
    loginUser,
    registerUser,
} from "../services/authService.js";

// Handle customer and vendor registration.
export const registerController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const user = await registerUser(req.body);

        res.status(201).json({
            success: true,
            message: "Registration successful.",
            data: {
                user,
            },
        });
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "An account with this email or phone already exists."
        ) {
            res.status(409).json({
                success: false,
                message: error.message,
            });
            return;
        }

        next(error);
    }
};

// Handle customer and vendor login.
export const loginController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const result = await loginUser(req.body);

        res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result,
        });
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Invalid credentials."
        ) {
            res.status(401).json({
                success: false,
                message: "Invalid credentials.",
            });
            return;
        }

        next(error);
    }
};
