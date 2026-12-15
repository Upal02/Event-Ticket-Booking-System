import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import { UserRole, type User } from "../generated/prisma/client.js";
import { prisma } from "../config/database.js";
import { HttpError } from "../utils/http.js";
import { toAuthUser } from "../utils/mappers.js";

/**
 * Registration, login and session logic for every role.
 *
 * Sign-up flow:
 *   1. startRegistration stores the details (password already hashed) in
 *      PendingRegistration together with a hashed OTP. No User exists yet.
 *   2. verifyRegistrationOtp checks the OTP, creates the User plus its
 *      Customer/Vendor profile, deletes the pending row and returns a JWT.
 *
 * Sessions are stateless JWTs; authMiddleware verifies them per request.
 */

type RegistrationRole = typeof UserRole.CUSTOMER | typeof UserRole.VENDOR;

interface RegisterUserInput {
    accountType: RegistrationRole;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    businessName?: string;
}

interface LoginUserInput {
    accountType: UserRole;
    identity: string;
    password: string;
}

const PASSWORD_SALT_ROUNDS = 12;
const OTP_TTL_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

// Development OTP: no SMS/email provider is used in this project.
const getDevelopmentOtp = () => process.env.DEV_OTP || "0000";

const DUPLICATE_ACCOUNT = "An account with this email or phone already exists.";

// Exported so the seed and createAdmin scripts hash passwords the same way.
export const hashPassword = (password: string) =>
    bcrypt.hash(password, PASSWORD_SALT_ROUNDS);

// Signs a JWT containing the user ID (sub) and role.
export const signToken = (user: Pick<User, "id" | "role">): string => {
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured.");
    }

    const expiresIn = (process.env.JWT_EXPIRES_IN ??
        "1d") as NonNullable<SignOptions["expiresIn"]>;

    return jwt.sign({ sub: user.id, role: user.role }, jwtSecret, {
        expiresIn,
    });
};

// Email and phone are both unique login identities, so either one clashing
// blocks the sign-up.
const assertNoExistingAccount = async (email: string, phone: string) => {
    const existingUser = await prisma.user.findFirst({
        where: { OR: [{ email }, { phone }] },
        select: { id: true },
    });

    if (existingUser) {
        throw new HttpError(409, DUPLICATE_ACCOUNT);
    }
};

// Step 1: validate details and keep them as a pending registration.
export const startRegistration = async (input: RegisterUserInput) => {
    const email = input.email.toLowerCase().trim();
    const phone = input.phone.trim();

    await assertNoExistingAccount(email, phone);

    // The OTP is stored hashed, like a password, so it cannot be read back
    // from the database.
    const [passwordHash, otpHash] = await Promise.all([
        hashPassword(input.password),
        bcrypt.hash(getDevelopmentOtp(), 10),
    ]);

    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60_000);

    const data = {
        accountType: input.accountType,
        fullName: input.fullName.trim(),
        email,
        phone,
        passwordHash,
        businessName:
            input.accountType === UserRole.VENDOR
                ? input.businessName!.trim()
                : null,
        otpHash,
        attempts: 0,
        expiresAt,
    };

    // Replace any earlier unfinished sign-up for the same email or phone.
    const pending = await prisma.$transaction(async (tx) => {
        await tx.pendingRegistration.deleteMany({
            where: { OR: [{ email }, { phone }] },
        });

        return tx.pendingRegistration.create({ data });
    });

    return {
        registrationId: pending.id,
        email: pending.email,
        accountType: pending.accountType,
        otpExpiresAt: expiresAt.toISOString(),
    };
};

// Step 2: verify the OTP, create the account and start a session.
export const verifyRegistrationOtp = async (
    registrationId: string,
    otp: string,
) => {
    const pending = await prisma.pendingRegistration.findUnique({
        where: { id: registrationId },
    });

    if (!pending) {
        throw new HttpError(
            404,
            "Registration not found or already completed. Please sign up again.",
        );
    }

    if (pending.expiresAt < new Date()) {
        await prisma.pendingRegistration.delete({ where: { id: pending.id } });
        throw new HttpError(410, "The OTP has expired. Please sign up again.");
    }

    // Brute-force guard: after MAX_OTP_ATTEMPTS wrong codes the user must
    // restart sign-up, which issues a fresh pending registration.
    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
        throw new HttpError(429, "Too many incorrect attempts. Please sign up again.");
    }

    if (!(await bcrypt.compare(otp, pending.otpHash))) {
        await prisma.pendingRegistration.update({
            where: { id: pending.id },
            data: { attempts: { increment: 1 } },
        });
        throw new HttpError(400, "Invalid OTP. Please try again.");
    }

    // Create the account and consume the pending row atomically. The
    // duplicate check is repeated because another sign-up with the same
    // email or phone may have completed since step 1.
    const user = await prisma.$transaction(async (tx) => {
        const existing = await tx.user.findFirst({
            where: { OR: [{ email: pending.email }, { phone: pending.phone }] },
            select: { id: true },
        });

        if (existing) {
            throw new HttpError(409, DUPLICATE_ACCOUNT);
        }

        const created = await tx.user.create({
            data: {
                fullName: pending.fullName,
                email: pending.email,
                phone: pending.phone,
                passwordHash: pending.passwordHash,
                role: pending.accountType,
                // Each role gets its matching profile row.
                ...(pending.accountType === UserRole.VENDOR
                    ? {
                          vendorProfile: {
                              create: { businessName: pending.businessName ?? "" },
                          },
                      }
                    : { customerProfile: { create: {} } }),
            },
            include: { vendorProfile: true },
        });

        await tx.pendingRegistration.delete({ where: { id: pending.id } });

        return created;
    });

    return { token: signToken(user), user: toAuthUser(user) };
};

// Login for every role. Admins may also use their username.
// The lookup is filtered by the requested accountType, so a vendor's
// credentials do not work on the customer login page and vice versa.
export const loginUser = async ({ accountType, identity, password }: LoginUserInput) => {
    const normalizedIdentity = identity.trim();

    const user = await prisma.user.findFirst({
        where: {
            role: accountType,
            OR: [
                { email: normalizedIdentity.toLowerCase() },
                { phone: normalizedIdentity },
                ...(accountType === UserRole.ADMIN
                    ? [{ username: normalizedIdentity }]
                    : []),
            ],
        },
        include: { vendorProfile: true },
    });

    // Same error for unknown accounts and wrong passwords.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new HttpError(401, "Invalid credentials.");
    }

    if (user.status !== "ACTIVE") {
        throw new HttpError(403, "This account has been deactivated. Please contact support.");
    }

    return { token: signToken(user), user: toAuthUser(user) };
};

// Returns the public view of a user (no password hash) for /auth/me and
// the customer profile endpoint.
export const getCurrentUser = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { vendorProfile: true },
    });

    if (!user) {
        throw new HttpError(404, "User not found.");
    }

    return toAuthUser(user);
};
