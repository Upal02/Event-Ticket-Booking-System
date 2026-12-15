// Provisions an administrator account. There is no public admin sign-up.
//
// PowerShell:
//   $env:ADMIN_EMAIL="ops@yourdomain.com"; $env:ADMIN_PASSWORD="<strong password>"; $env:ADMIN_NAME="Ops Admin"
//   npm run create-admin
//
// Optional: ADMIN_USERNAME, ADMIN_PHONE (+91XXXXXXXXXX).

import "dotenv/config";

import { prisma } from "../config/database.js";
import { hashPassword } from "../services/authService.js";

const main = async () => {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? "";
    const fullName = process.env.ADMIN_NAME?.trim() || "Administrator";
    const username = process.env.ADMIN_USERNAME?.trim() || null;
    const phone = process.env.ADMIN_PHONE?.trim() || null;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Set ADMIN_EMAIL to a valid email address.");
    }

    // At least 10 characters with upper, lower, digit and symbol.
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,64}$/.test(password)) {
        throw new Error(
            "ADMIN_PASSWORD must be 10-64 characters with upper/lower case letters, a digit and a symbol.",
        );
    }

    // Refuse to overwrite: the script only ever creates a new account.
    const existing = await prisma.user.findFirst({
        where: {
            OR: [
                { email },
                ...(username ? [{ username }] : []),
                ...(phone ? [{ phone }] : []),
            ],
        },
    });

    if (existing) {
        throw new Error("An account with this email, username or phone already exists. Nothing was changed.");
    }

    const admin = await prisma.user.create({
        data: {
            fullName,
            email,
            username,
            phone,
            role: "ADMIN",
            passwordHash: await hashPassword(password),
        },
    });

    console.log(`Administrator created: ${admin.email} (${admin.id})`);
};

main()
    .catch((error: unknown) => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
