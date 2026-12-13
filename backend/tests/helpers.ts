import request from "supertest";
import { expect } from "vitest";

import app from "../src/app.js";
import { prisma } from "../src/config/database.js";

export const api = () => request(app);

// Emails created by this test run, removed in cleanupTestUsers().
const createdEmails = new Set<string>();
let counter = 0;

export const uniqueContact = (prefix: string) => {
    counter++;
    const id = `${Date.now()}${counter}${Math.floor(Math.random() * 1000)}`;
    const email = `${prefix}.test${id}@example.com`;
    createdEmails.add(email);
    return { email, phone: `+919${id.slice(-9)}` };
};

export const registrationData = (
    accountType: "CUSTOMER" | "VENDOR",
    overrides: Record<string, unknown> = {},
) => ({
    accountType,
    fullName: accountType === "VENDOR" ? "Test Vendor" : "Test Customer",
    ...uniqueContact(accountType.toLowerCase()),
    password: "SecurePass123!",
    confirmPassword: "SecurePass123!",
    ...(accountType === "VENDOR" ? { businessName: "Test Events" } : {}),
    ...overrides,
});

// Full sign-up: register, then verify the development OTP.
export const createAccount = async (accountType: "CUSTOMER" | "VENDOR") => {
    const data = registrationData(accountType);
    const registration = await api().post("/api/auth/register").send(data);
    expect(registration.status).toBe(202);

    const verification = await api()
        .post("/api/auth/verify-otp")
        .send({ registrationId: registration.body.data.registrationId, otp: "0000" });
    expect(verification.status).toBe(201);

    return {
        data,
        token: verification.body.data.token as string,
        user: verification.body.data.user,
    };
};

// Admin session using the seeded administrator (run `npm run seed` first).
export const adminToken = async () => {
    const response = await api().post("/api/auth/login").send({
        accountType: "ADMIN",
        identity: "admin@eventspace.example.com",
        password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
    });
    expect(response.status).toBe(200);
    return response.body.data.token as string;
};

export const cleanupTestUsers = async () => {
    const emails = [...createdEmails];
    if (!emails.length) return;

    const users = await prisma.user.findMany({
        where: { email: { in: emails } },
        select: { id: true },
    });
    const userIds = users.map((user) => user.id);

    // Events published from test requests, then bookings, then users.
    const events = await prisma.event.findMany({
        where: { vendorId: { in: userIds } },
        select: { id: true },
    });
    const eventIds = events.map((event) => event.id);

    await prisma.booking.deleteMany({
        where: { OR: [{ userId: { in: userIds } }, { eventId: { in: eventIds } }] },
    });
    await prisma.event.deleteMany({ where: { id: { in: eventIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.pendingRegistration.deleteMany({ where: { email: { in: emails } } });
};
