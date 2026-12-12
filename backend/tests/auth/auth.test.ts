
import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

const createUniqueId = () =>
    `${Date.now()}${Math.floor(Math.random() * 10000)}`;

describe("POST /api/auth/register", () => {
    it("should register a customer with valid details", async () => {
        const uniqueId = createUniqueId();

        const customerData = {
            accountType: "CUSTOMER",
            fullName: "Test Customer",
            email: `customer${uniqueId}@example.com`,
            phone: `+919${uniqueId.slice(-9)}`,
            password: "SecurePass123!",
            confirmPassword: "SecurePass123!",
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(customerData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.email).toBe(customerData.email);
        expect(response.body.data.user.role).toBe("CUSTOMER");
        expect(response.body.data.user.passwordHash).toBeUndefined();
    });

    it("should register a vendor with valid details", async () => {
        const uniqueId = createUniqueId();

        const vendorData = {
            accountType: "VENDOR",
            businessName: "Test Events",
            fullName: "Test Vendor",
            email: `vendor${uniqueId}@example.com`,
            phone: `+919${uniqueId.slice(-9)}`,
            password: "SecurePass123!",
            confirmPassword: "SecurePass123!",
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(vendorData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.email).toBe(vendorData.email);
        expect(response.body.data.user.role).toBe("VENDOR");
        expect(response.body.data.user.passwordHash).toBeUndefined();
        expect(response.body.data.user.vendorProfile.businessName)
            .toBe(vendorData.businessName);
    });

    it("should reject registration when passwords do not match", async () => {
        const customerData = {
            accountType: "CUSTOMER",
            fullName: "Test Customer",
            email: "customer@example.com",
            phone: "+919876543210",
            password: "SecurePass123!",
            confirmPassword: "DifferentPass123!",
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(customerData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should reject public admin registration", async () => {
        const adminData = {
            accountType: "ADMIN",
            fullName: "Test Admin",
            email: "admin@example.com",
            password: "SecurePass123!",
            confirmPassword: "SecurePass123!",
        };

        const response = await request(app)
            .post("/api/auth/register")
            .send(adminData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });
});

describe("POST /api/auth/login", () => {
    let testCounter = 0;

    const createTestAccount = async (
        accountType: "CUSTOMER" | "VENDOR"
    ) => {
        testCounter++;

        const uniqueId = `${Date.now()}${testCounter}`;

        const userData = {
            accountType,
            fullName: "Login Test User",
            email: `login${uniqueId}@example.com`,
            phone: `+919${uniqueId.slice(-9)}`,
            password: "SecurePass123!",
            confirmPassword: "SecurePass123!",
            ...(accountType === "VENDOR"
                ? { businessName: "Login Test Events" }
                : {}),
        };

        const registration = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(registration.status).toBe(201);

        return userData;
    };

    it("should allow a customer to login using email", async () => {
        const user = await createTestAccount("CUSTOMER");

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "CUSTOMER",
                identity: user.email,
                password: user.password,
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
        expect(response.body.data.user.role).toBe("CUSTOMER");
    });

    it("should allow a customer to login using phone", async () => {
        const user = await createTestAccount("CUSTOMER");

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "CUSTOMER",
                identity: user.phone,
                password: user.password,
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
    });

    it("should allow a vendor to login using email", async () => {
        const user = await createTestAccount("VENDOR");

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "VENDOR",
                identity: user.email,
                password: user.password,
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
        expect(response.body.data.user.role).toBe("VENDOR");
    });

    it("should reject login with an incorrect password", async () => {
        const user = await createTestAccount("CUSTOMER");

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "CUSTOMER",
                identity: user.email,
                password: "WrongPassword123!",
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject login for a non-existent account", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "CUSTOMER",
                identity: "nonexistent@example.com",
                password: "SecurePass123!",
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject a customer attempting vendor login", async () => {
        const user = await createTestAccount("CUSTOMER");

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                accountType: "VENDOR",
                identity: user.email,
                password: user.password,
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });
});
