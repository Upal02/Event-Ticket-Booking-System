import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { prisma } from "../config/database.js";
import type { UserRole } from "../generated/prisma/client.js";

export interface AuthenticatedUser {
    id: string;
    role: UserRole;
}

declare module "express-serve-static-core" {
    interface Request {
        user?: AuthenticatedUser;
    }
}

const deny = (res: Response, status: 401 | 403, message: string): void => {
    res.status(status).json({ success: false, message });
};

// Verifies the Bearer JWT and loads the current (active) user.
export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    const header = req.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
        deny(res, 401, "Authentication required.");
        return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        next(new Error("JWT_SECRET is not configured."));
        return;
    }

    let payload: jwt.JwtPayload & { sub: string };

    try {
        const decoded = jwt.verify(header.slice(7), jwtSecret);

        if (typeof decoded === "string" || !decoded.sub) {
            throw new jwt.JsonWebTokenError("Invalid payload.");
        }

        payload = { ...decoded, sub: decoded.sub };
    } catch (error) {
        deny(
            res,
            401,
            error instanceof jwt.TokenExpiredError
                ? "Session expired. Please log in again."
                : "Invalid authentication token.",
        );
        return;
    }

    // Re-check the account so deleted or suspended users lose access at once.
    const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, role: true, status: true },
    });

    if (!user || user.status !== "ACTIVE") {
        deny(res, 401, "Your account is not active. Please log in again.");
        return;
    }

    req.user = { id: user.id, role: user.role };
    next();
};

// Restricts a route to the given roles. Use after authenticate.
export const authorize =
    (...roles: UserRole[]) =>
    (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            deny(res, 401, "Authentication required.");
            return;
        }

        if (!roles.includes(req.user.role)) {
            deny(res, 403, "You do not have permission to perform this action.");
            return;
        }

        next();
    };

// Returns the authenticated user ID (routes using this are behind authenticate).
export const currentUserId = (req: Request): string => req.user!.id;
