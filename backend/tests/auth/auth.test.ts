
import { afterAll, describe, expect, it } from "vitest";

import {
    api,
    cleanupTestUsers,
    createAccount,
    registrationData,
} from "../helpers.js";

afterAll(cleanupTestUsers);

describe("POST /api/auth/register + /verify-otp", () => {
    it("should hold a customer registration until the OTP is verified", async () => {
        const data = registrationData("CUSTOMER");

        const registration = await api().post("/api/auth/register").send(data);

        expect(registration.status).toBe(202);
        expect(registration.body.success).toBe(true);
        expect(registration.body.data.registrationId).toBeTypeOf("string");

        // No account exists before verification.
        const login = await api().post("/api/auth/login").send({
            accountType: "CUSTOMER",
            identity: data.email,
            password: data.password,
        });
        expect(login.status).toBe(401);
    });

    it("should create a customer and return a session on OTP 0000", async () => {
        const { data, token, user } = await createAccount("CUSTOMER");

        expect(token).toBeTypeOf("string");
        expect(user.email).toBe(data.email);
        expect(user.role).toBe("CUSTOMER");
        expect(user.passwordHash).toBeUndefined();
    });

    it("should create a vendor with a business profile", async () => {
        const { data, user } = await createAccount("VENDOR");

        expect(user.role).toBe("VENDOR");
        expect(user.vendorProfile.businessName).toBe(data.businessName);
    });

    it("should reject an incorrect OTP", async () => {
        const registration = await api()
            .post("/api/auth/register")
            .send(registrationData("CUSTOMER"));

        const response = await api().post("/api/auth/verify-otp").send({
            registrationId: registration.body.data.registrationId,
            otp: "1234",
        });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject duplicate email registration", async () => {
        const { data } = await createAccount("CUSTOMER");

        const response = await api()
            .post("/api/auth/register")
            .send({ ...registrationData("CUSTOMER"), email: data.email });

        expect(response.status).toBe(409);
    });

    it("should reject registration when passwords do not match", async () => {
        const response = await api()
            .post("/api/auth/register")
            .send(registrationData("CUSTOMER", { confirmPassword: "DifferentPass123!" }));

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject public admin registration", async () => {
        const response = await api().post("/api/auth/register").send({
            accountType: "ADMIN",
            fullName: "Test Admin",
            email: "admin@example.com",
            password: "SecurePass123!",
            confirmPassword: "SecurePass123!",
        });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });
});

describe("POST /api/auth/login", () => {
    it("should allow a customer to login using email", async () => {
        const { data } = await createAccount("CUSTOMER");

        const response = await api().post("/api/auth/login").send({
            accountType: "CUSTOMER",
            identity: data.email,
            password: data.password,
        });

        expect(response.status).toBe(200);
        expect(response.body.data.token).toBeTypeOf("string");
        expect(response.body.data.user.role).toBe("CUSTOMER");
    });

    it("should allow a customer to login using phone", async () => {
        const { data } = await createAccount("CUSTOMER");

        const response = await api().post("/api/auth/login").send({
            accountType: "CUSTOMER",
            identity: data.phone,
            password: data.password,
        });

        expect(response.status).toBe(200);
    });

    it("should allow a vendor to login using email", async () => {
        const { data } = await createAccount("VENDOR");

        const response = await api().post("/api/auth/login").send({
            accountType: "VENDOR",
            identity: data.email,
            password: data.password,
        });

        expect(response.status).toBe(200);
        expect(response.body.data.user.role).toBe("VENDOR");
    });

    it("should allow the seeded admin to login by username", async () => {
        const response = await api().post("/api/auth/login").send({
            accountType: "ADMIN",
            identity: "admin",
            password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
        });

        expect(response.status).toBe(200);
        expect(response.body.data.user.role).toBe("ADMIN");
    });

    it("should reject login with an incorrect password", async () => {
        const { data } = await createAccount("CUSTOMER");

        const response = await api().post("/api/auth/login").send({
            accountType: "CUSTOMER",
            identity: data.email,
            password: "WrongPassword123!",
        });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid credentials.");
    });

    it("should reject login for a non-existent account", async () => {
        const response = await api().post("/api/auth/login").send({
            accountType: "CUSTOMER",
            identity: "missing.account@example.com",
            password: "SecurePass123!",
        });

        expect(response.status).toBe(401);
    });

    it("should reject a customer attempting vendor login", async () => {
        const { data } = await createAccount("CUSTOMER");

        const response = await api().post("/api/auth/login").send({
            accountType: "VENDOR",
            identity: data.email,
            password: data.password,
        });

        expect(response.status).toBe(401);
    });
});

describe("Session endpoints and middleware", () => {
    it("should restore the session with GET /api/auth/me", async () => {
        const { token, user } = await createAccount("CUSTOMER");

        const response = await api()
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.data.user.id).toBe(user.id);
    });

    it("should return 401 without a token and for an invalid token", async () => {
        expect((await api().get("/api/auth/me")).status).toBe(401);

        const response = await api()
            .get("/api/auth/me")
            .set("Authorization", "Bearer not-a-real-token");
        expect(response.status).toBe(401);
    });

    it("should return 403 when a customer calls an admin endpoint", async () => {
        const { token } = await createAccount("CUSTOMER");

        const response = await api()
            .get("/api/admin/customers")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);
    });
});
