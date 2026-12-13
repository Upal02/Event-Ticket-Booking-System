// End-to-end API workflows against the real database.
// Requires migrations + seed (admin account and cities).

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { prisma } from "../../src/config/database.js";
import { adminToken, api, cleanupTestUsers, createAccount } from "../helpers.js";

afterAll(cleanupTestUsers);

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

const eventRequest = (title: string, quantity = 3) => ({
    title,
    category: "Concert",
    description: "A test concert submitted by an automated test.",
    image: "/posters/generated/indie-fest.svg",
    imageFileName: "poster.svg",
    date: "2027-06-01",
    startTime: "19:00",
    endTime: "22:00",
    venue: {
        venueName: "Automated Test Hall",
        venueType: "Auditorium",
        city: "Pune",
        address: "Test Road, Pune, Maharashtra",
        capacity: 100,
    },
    ticketCategories: [
        { id: "t1", name: "Regular", description: "", price: 500, quantity },
    ],
});

let admin: string;
let vendor: Awaited<ReturnType<typeof createAccount>>;
let customerA: Awaited<ReturnType<typeof createAccount>>;
let customerB: Awaited<ReturnType<typeof createAccount>>;

beforeAll(async () => {
    admin = await adminToken();
    vendor = await createAccount("VENDOR");
    customerA = await createAccount("CUSTOMER");
    customerB = await createAccount("CUSTOMER");
});

describe("Vendor request → admin review → publication → booking", () => {
    let requestId: string;
    let ticketCategoryId: string;

    it("vendor submits an event request (Pending)", async () => {
        const response = await api()
            .post("/api/vendor/requests")
            .set(auth(vendor.token))
            .send(eventRequest("Automated Test Concert"));

        expect(response.status).toBe(201);
        expect(response.body.data.request.status).toBe("Pending");
        requestId = response.body.data.request.id;

        const list = await api().get("/api/vendor/requests").set(auth(vendor.token));
        expect(list.body.data.requests.map((r: { id: string }) => r.id)).toContain(requestId);
    });

    it("rejects invalid request input", async () => {
        const response = await api()
            .post("/api/vendor/requests")
            .set(auth(vendor.token))
            .send({ ...eventRequest("Bad"), ticketCategories: [] });

        expect(response.status).toBe(400);
    });

    it("admin approves; it is not published automatically", async () => {
        const response = await api()
            .patch(`/api/admin/requests/${requestId}/review`)
            .set(auth(admin))
            .send({ decision: "Approved", adminRemarks: "Looks good." });

        expect(response.status).toBe(200);
        expect(response.body.data.request.status).toBe("Approved");
        expect(response.body.data.request.publicationStatus).toBe("Not Published");

        const again = await api()
            .patch(`/api/admin/requests/${requestId}/review`)
            .set(auth(admin))
            .send({ decision: "Rejected" });
        expect(again.status).toBe(409);

        const vendorView = await api()
            .get(`/api/vendor/requests/${requestId}`)
            .set(auth(vendor.token));
        expect(vendorView.body.data.request.adminRemarks).toBe("Looks good.");
    });

    it("admin publishes the approved request as an event", async () => {
        const response = await api()
            .patch(`/api/admin/requests/${requestId}/publication`)
            .set(auth(admin))
            .send({ publicationStatus: "Published" });

        expect(response.status).toBe(200);
        expect(response.body.data.event.id).toBe(requestId);
        expect(response.body.data.event.status).toBe("Published");
    });

    it("customers can browse and search the published event", async () => {
        const list = await api().get("/api/events").query({ city: "Pune", search: "Automated Test" });
        expect(list.status).toBe(200);
        expect(list.body.data.events.map((e: { id: string }) => e.id)).toContain(requestId);

        const details = await api().get(`/api/events/${requestId}`);
        expect(details.body.data.details.ticketCategories).toHaveLength(1);
        ticketCategoryId = details.body.data.details.ticketCategories[0].id;
    });

    it("handles failed and successful simulated payments without overselling", async () => {
        const book = (token: string, quantity: number) =>
            api()
                .post("/api/customer/bookings")
                .set(auth(token))
                .send({
                    eventId: requestId,
                    tickets: [{ ticketCategoryId, quantity }],
                    contactName: "Test Buyer",
                    contactEmail: "buyer@example.com",
                    contactPhone: "+919999999999",
                });

        // More than available is refused up front.
        expect((await book(customerA.token, 4)).status).toBe(409);

        // Two customers each hold a pending booking for 2 of the 3 tickets.
        const bookingA = (await book(customerA.token, 2)).body.data.booking;
        const bookingB = (await book(customerB.token, 2)).body.data.booking;
        expect(bookingA.bookingStatus).toBe("PENDING");
        expect(bookingA.totalAmount).toBe(1020); // 2 × 500 + 2% fee

        // Simulated failure keeps the booking pending and inventory untouched.
        const failed = await api()
            .post(`/api/customer/bookings/${bookingA.id}/pay`)
            .set(auth(customerA.token))
            .send({ paymentMethod: "UPI", simulateFailure: true });
        expect(failed.status).toBe(402);

        // Another customer cannot pay for or read this booking.
        const foreign = await api()
            .post(`/api/customer/bookings/${bookingA.id}/pay`)
            .set(auth(customerB.token))
            .send({ paymentMethod: "UPI" });
        expect(foreign.status).toBe(404);
        expect(
            (await api().get(`/api/customer/bookings/${bookingA.id}`).set(auth(customerB.token))).status,
        ).toBe(404);

        const paid = await api()
            .post(`/api/customer/bookings/${bookingA.id}/pay`)
            .set(auth(customerA.token))
            .send({ paymentMethod: "UPI" });
        expect(paid.status).toBe(200);
        expect(paid.body.data.booking.bookingStatus).toBe("CONFIRMED");
        expect(paid.body.data.booking.paymentStatus).toBe("PAID");

        // No double confirmation.
        const duplicate = await api()
            .post(`/api/customer/bookings/${bookingA.id}/pay`)
            .set(auth(customerA.token))
            .send({ paymentMethod: "UPI" });
        expect(duplicate.status).toBe(409);

        // Only 1 ticket is left, so customer B's payment for 2 is refused.
        const soldOut = await api()
            .post(`/api/customer/bookings/${bookingB.id}/pay`)
            .set(auth(customerB.token))
            .send({ paymentMethod: "CARD" });
        expect(soldOut.status).toBe(409);

        const category = await prisma.ticketCategory.findUniqueOrThrow({ where: { id: ticketCategoryId } });
        expect(category.availableQuantity).toBe(1);

        // History, by reference, and vendor stats.
        const history = await api().get("/api/customer/bookings").set(auth(customerA.token));
        expect(history.body.data.bookings[0].bookingReference).toBe(bookingA.bookingReference);

        const byReference = await api()
            .get(`/api/customer/bookings/${bookingA.bookingReference}`)
            .set(auth(customerA.token));
        expect(byReference.body.data.booking.id).toBe(bookingA.id);

        const dashboard = await api().get("/api/vendor/dashboard").set(auth(vendor.token));
        expect(dashboard.body.data.eventStats[0]).toMatchObject({ eventId: requestId, ticketsSold: 2 });

        // Admin cancellation refunds and restores inventory.
        const cancelled = await api()
            .patch(`/api/admin/bookings/${bookingA.id}/cancel`)
            .set(auth(admin));
        expect(cancelled.body.data.booking.bookingStatus).toBe("CANCELLED");
        expect(cancelled.body.data.booking.paymentStatus).toBe("REFUNDED");

        const restored = await prisma.ticketCategory.findUniqueOrThrow({ where: { id: ticketCategoryId } });
        expect(restored.availableQuantity).toBe(3);
    });

    it("customer wishlist add, list and remove", async () => {
        const added = await api().post(`/api/customer/wishlist/${requestId}`).set(auth(customerA.token));
        expect(added.body.data.events.map((e: { id: string }) => e.id)).toContain(requestId);

        const removed = await api().delete(`/api/customer/wishlist/${requestId}`).set(auth(customerA.token));
        expect(removed.body.data.events.map((e: { id: string }) => e.id)).not.toContain(requestId);
    });

    it("admin rejects a different request", async () => {
        const created = await api()
            .post("/api/vendor/requests")
            .set(auth(vendor.token))
            .send(eventRequest("Automated Rejected Concert"));

        const response = await api()
            .patch(`/api/admin/requests/${created.body.data.request.id}/review`)
            .set(auth(admin))
            .send({ decision: "Rejected", adminRemarks: "Missing permits." });

        expect(response.body.data.request.status).toBe("Rejected");

        const publish = await api()
            .patch(`/api/admin/requests/${created.body.data.request.id}/publication`)
            .set(auth(admin))
            .send({ publicationStatus: "Published" });
        expect(publish.status).toBe(409);
    });
});

describe("Admin management", () => {
    it("creates, updates, changes status and deletes an event", async () => {
        const form = {
            title: "Automated Admin Event",
            category: "Private Event",
            image: "/posters/generated/food-festival.svg",
            date: "2027-07-01",
            time: "6:00 PM",
            venue: "Automated Admin Venue",
            city: "Chennai",
            price: 300,
            status: "Draft",
        };

        const created = await api().post("/api/admin/events").set(auth(admin)).send(form);
        expect(created.status).toBe(201);
        const id = created.body.data.event.id;

        const updated = await api()
            .put(`/api/admin/events/${id}`)
            .set(auth(admin))
            .send({ ...form, title: "Automated Admin Event (Updated)", price: 350 });
        expect(updated.body.data.event).toMatchObject({ title: "Automated Admin Event (Updated)", price: 350 });

        const published = await api()
            .patch(`/api/admin/events/${id}/status`)
            .set(auth(admin))
            .send({ status: "Published" });
        expect(published.body.data.event.status).toBe("Published");

        const deleted = await api().delete(`/api/admin/events/${id}`).set(auth(admin));
        expect(deleted.body.data.deleted).toBe(true);

        const invalid = await api().post("/api/admin/events").set(auth(admin)).send({ ...form, city: "Atlantis" });
        expect(invalid.status).toBe(400);
    });

    it("lists customers, vendors, bookings and stats", async () => {
        for (const path of ["customers", "vendors", "bookings", "requests", "events", "stats"]) {
            const response = await api().get(`/api/admin/${path}`).set(auth(admin));
            expect(response.status, path).toBe(200);
        }
    });

    it("suspends a vendor, blocking login and existing tokens", async () => {
        const suspended = await api()
            .patch(`/api/admin/vendors/${vendor.user.id}/status`)
            .set(auth(admin))
            .send({ status: "Suspended" });
        expect(suspended.body.data.status).toBe("Suspended");

        const login = await api().post("/api/auth/login").send({
            accountType: "VENDOR",
            identity: vendor.data.email,
            password: vendor.data.password,
        });
        expect(login.status).toBe(403);

        expect((await api().get("/api/vendor/profile").set(auth(vendor.token))).status).toBe(401);
    });
});
