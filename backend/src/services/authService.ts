
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import { UserRole } from "../generated/prisma/client.js";
import { prisma } from "../config/database.js";

interface RegisterUserInput {
    accountType: typeof UserRole.CUSTOMER | typeof UserRole.VENDOR;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    businessName?: string;
}

interface LoginUserInput {
    accountType: typeof UserRole.CUSTOMER | typeof UserRole.VENDOR;
    identity: string;
    password: string;
}

export const registerUser = async (userData: RegisterUserInput) => {
    const {
        accountType,
        fullName,
        email,
        phone,
        password,
        businessName,
    } = userData;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone.trim();

    // Check whether the email or phone is already registered.
    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: normalizedEmail },
                { phone: normalizedPhone },
            ],
        },
        select: {
            id: true,
        },
    });

    if (existingUser) {
        throw new Error("An account with this email or phone already exists.");
    }

    // Vendor accounts must have a business name.
    if (accountType === UserRole.VENDOR && !businessName?.trim()) {
        throw new Error("Business name is required for vendor registration.");
    }

    // Hash the password before storing it.
    const passwordHash = await bcrypt.hash(password, 12);

    // Create the user and, for vendors, their business profile.
    const user = await prisma.user.create({
        data: {
            fullName: fullName.trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            passwordHash,
            role: accountType,

            ...(accountType === UserRole.VENDOR
                ? {
                    vendorProfile: {
                        create: {
                            businessName: businessName!.trim(),
                        },
                    },
                }
                : {}),
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
            vendorProfile: {
                select: {
                    businessName: true,
                },
            },
        },
    });

    return user;
};

export const loginUser = async (loginData: LoginUserInput) => {
    const { accountType, identity, password } = loginData;

    // Ensure the JWT secret is configured.
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured.");
    }

    // Provide a default token expiry if none is configured.
    const expiresIn = (
        process.env.JWT_EXPIRES_IN ?? "1d"
    ) as NonNullable<SignOptions["expiresIn"]>;

    const normalizedIdentity = identity.trim();

    // Find the account using email or phone and verify its role.
    const user = await prisma.user.findFirst({
        where: {
            role: accountType,
            OR: [
                { email: normalizedIdentity.toLowerCase() },
                { phone: normalizedIdentity },
            ],
        },
    });

    // Use the same error for unknown accounts and incorrect passwords.
    if (!user) {
        throw new Error("Invalid credentials.");
    }

    // Compare the supplied password with the stored password hash.
    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Invalid credentials.");
    }

    // Configure JWT signing options.
    const signOptions: SignOptions = {
        expiresIn,
    };

    // Generate a JWT containing the user's ID and role.
    const token = jwt.sign(
        {
            sub: user.id,
            role: user.role,
        },
        jwtSecret,
        signOptions
    );

    // Exclude the password hash from the returned user object.
    const { passwordHash: _, ...safeUser } = user;

    return {
        token,
        user: safeUser,
    };
};
