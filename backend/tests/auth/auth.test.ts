
import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

describe("POST /api/auth/register", () => {
    it("should register a customer with valid details", async () => {
        const customerData = {
            role: "CUSTOMER",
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
});
