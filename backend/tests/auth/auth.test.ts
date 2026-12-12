
import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

describe("POST /api/auth/register", () => {
    it("should register a customer with valid details", async () => {
        const customerData = {
            accountType: "CUSTOMER",
            fullName: "Test Customer",
            email: "customer@example.com",
            phone: "+919876543210",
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
        const vendorData = {
            accountType: "VENDOR",
            businessName: "Test Events",
            fullName: "Test Vendor",
            email: "vendor@example.com",
            phone: "+919876543211",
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
