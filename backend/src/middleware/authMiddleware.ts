import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { prisma } from "../config/database.js";
import type { UserRole } from "../generated/prisma/client.js";

/**
 * Authentication and role-based access control.
 *
 * Typical usage in a router:
 *   router.use(authenticate, authorize("VENDOR"));
 *
 * authenticate answers "who is calling?" (401 on failure) and authorize
 * answers "may this role do this?" (403 on failure).
 */

// The minimal identity attached to req.user once a token is verified.
export interface AuthenticatedUser {
    id: string;
    role: UserRole;
}

// Adds the optional `user` property to Express's Request type.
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
        // slice(7) strips the "Bearer " prefix.
        const decoded = jwt.verify(header.slice(7), jwtSecret);

        // Tokens are issued with the user ID as `sub` (see authService).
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

    // The role comes from the database, not the token, so a role change
    // takes effect without waiting for the token to expire.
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
