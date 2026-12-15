import Joi from "joi";

import { phoneSchema } from "./authValidator.js";
import {
    CATEGORY_LABELS,
    EVENT_STATUS_LABELS,
    VENUE_TYPE_LABELS,
} from "../utils/mappers.js";

/**
 * Joi schemas for the customer, vendor and admin APIs. Enum-like fields
 * accept the display labels from mappers.ts (e.g. "Private Event"), so the
 * allowed values stay in sync with what the API returns.
 */

const categories = Object.values(CATEGORY_LABELS);
const eventStatuses = Object.values(EVENT_STATUS_LABELS);
const venueTypes = Object.values(VENUE_TYPE_LABELS);

const isoDate = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).messages({
    "string.pattern.base": "Date must use the YYYY-MM-DD format.",
});

// Posters are URLs/paths or data URLs uploaded from the vendor form (≤ ~5 MB).
const image = Joi.string().trim().max(7_000_000);

// ============================================
// PUBLIC / CUSTOMER
// ============================================

export const eventQuerySchema = Joi.object({
    city: Joi.string().trim().allow(""),
    category: Joi.string().valid(...categories),
    search: Joi.string().trim().max(100).allow(""),
});

export const customerProfileSchema = Joi.object({
    fullName: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().trim().email().lowercase().required(),
    phone: phoneSchema.required(),
});

export const createBookingSchema = Joi.object({
    eventId: Joi.string().uuid().required(),
    tickets: Joi.array()
        .items(
            Joi.object({
                ticketCategoryId: Joi.string().uuid().required(),
                quantity: Joi.number().integer().min(1).max(10).required(),
            }),
        )
        .min(1)
        // Each ticket type may appear only once per booking.
        .unique("ticketCategoryId")
        .required(),
    contactName: Joi.string().trim().min(2).max(100).required(),
    contactEmail: Joi.string().trim().email().required(),
    contactPhone: Joi.string().trim().min(10).max(20).required(),
});

export const paymentSchema = Joi.object({
    paymentMethod: Joi.string().valid("UPI", "CARD", "NET BANKING").required(),
    // Demo switch: lets testers exercise the failure path.
    simulateFailure: Joi.boolean().default(false),
});

// ============================================
// VENDOR
// ============================================

export const vendorProfileSchema = Joi.object({
    ownerName: Joi.string().trim().min(2).max(100).required(),
    businessName: Joi.string().trim().min(2).max(150).required(),
    phone: phoneSchema.required(),
    businessDescription: Joi.string().trim().max(1000).allow(""),
});

export const eventRequestSchema = Joi.object({
    title: Joi.string().trim().min(3).max(150).required(),
    category: Joi.string().valid(...categories).required(),
    description: Joi.string().trim().min(10).max(5000).required(),
    image: image.required(),
    imageFileName: Joi.string().trim().max(255).allow(""),
    date: isoDate.required(),
    startTime: Joi.string().trim().max(20).required(),
    endTime: Joi.string().trim().max(20).required(),
    venue: Joi.object({
        venueName: Joi.string().trim().min(2).max(150).required(),
        venueType: Joi.string().valid(...venueTypes).required(),
        city: Joi.string().trim().required(),
        address: Joi.string().trim().min(5).max(500).required(),
        capacity: Joi.number().integer().min(1).max(500000).required(),
    }).required(),
    ticketCategories: Joi.array()
        .items(
            Joi.object({
                id: Joi.string().trim().max(100).required(),
                name: Joi.string().trim().min(1).max(60).required(),
                description: Joi.string().trim().max(300).allow(""),
                price: Joi.number().integer().min(0).max(1_000_000).required(),
                quantity: Joi.number().integer().min(1).max(500000).required(),
            }),
        )
        .min(1)
        .max(10)
        // Ticket names must be unique, ignoring case ("VIP" vs "vip").
        .unique((a, b) => a.name.toLowerCase() === b.name.toLowerCase())
        .required(),
});

// ============================================
// ADMIN
// ============================================

export const reviewRequestSchema = Joi.object({
    decision: Joi.string().valid("Approved", "Rejected").required(),
    adminRemarks: Joi.string().trim().max(1000).allow(""),
});

export const publicationSchema = Joi.object({
    publicationStatus: Joi.string().valid("Published", "Unpublished").required(),
});

export const adminEventSchema = Joi.object({
    title: Joi.string().trim().min(2).max(150).required(),
    category: Joi.string().valid(...categories).required(),
    // Optional on edit: an empty image keeps the existing poster.
    image: image.allow("").default(""),
    description: Joi.string().trim().max(5000).allow(""),
    date: isoDate.required(),
    time: Joi.string().trim().min(1).max(20).required(),
    venue: Joi.string().trim().min(2).max(150).required(),
    city: Joi.string().trim().required(),
    price: Joi.number().integer().min(0).max(1_000_000).required(),
    status: Joi.string().valid(...eventStatuses).required(),
});

export const eventStatusSchema = Joi.object({
    status: Joi.string().valid(...eventStatuses).required(),
});

export const accountStatusSchema = Joi.object({
    status: Joi.string().valid("Active", "Inactive", "Suspended").required(),
});
