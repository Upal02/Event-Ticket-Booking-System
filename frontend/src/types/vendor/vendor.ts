// Types for the vendor portal: profiles, event requests (with venue and
// ticket proposals), dashboard stats and the request form.

import type {
    EventCategory,
} from '../customer/event'

// ============================================
// VENDOR PROFILE
// ============================================

// Represents a registered vendor and their business information.
export interface VendorProfile {
    id: string
    ownerName: string
    businessName: string
    email: string
    phone: string
    businessDescription?: string
    registeredAt: string
    // Provided by the admin vendor list API.
    status?: 'Active' | 'Inactive' | 'Suspended'
    totalRequests?: number
    totalEvents?: number
}

// ============================================
// VENUE INFORMATION
// ============================================

// Describes the venue proposed by a vendor for an event.
export type VenueType =
    | 'Stadium'
    | 'Arena'
    | 'Auditorium'
    | 'Convention Centre'
    | 'Open Air'
    | 'Theatre'
    | 'Other'

export interface VendorVenue {
    venueName: string
    venueType: VenueType
    city: string
    address: string
    capacity: number
}

// ============================================
// TICKET CATEGORIES
// ============================================

// Each event can contain multiple ticket categories.
export interface VendorTicketCategory {
    id: string
    name: string
    description?: string
    price: number
    quantity: number
}

// ============================================
// EVENT REQUEST
// ============================================

// Tracks the admin's decision on a vendor-submitted event.
export type EventRequestStatus =
    | 'Pending'
    | 'Approved'
    | 'Rejected'

// Approval and publication are separate processes.
export type EventPublicationStatus =
    | 'Not Published'
    | 'Published'
    | 'Unpublished'

// Complete information submitted by a vendor for admin review.
export interface VendorEventRequest {
    id: string
    vendorId: string

    // Event information.
    title: string
    category: EventCategory
    description: string

    // Image information.
    image: string
    imageFileName?: string

    // Event schedule.
    date: string
    startTime: string
    endTime: string

    // Proposed venue and location.
    venue: VendorVenue

    // Proposed ticket categories and pricing.
    ticketCategories: VendorTicketCategory[]

    // Request tracking.
    status: EventRequestStatus
    publicationStatus: EventPublicationStatus
    submittedAt: string
    reviewedAt?: string
    adminRemarks?: string
}

// ============================================
// VENDOR EVENT STATISTICS
// ============================================

// Basic statistics for a vendor's event.
export interface VendorEventStats {
    eventId: string
    totalCustomers: number
    ticketsSold: number
}

// ============================================
// VENDOR DASHBOARD STATISTICS
// ============================================

export interface VendorDashboardStats {
    totalRequests: number
    pendingRequests: number
    approvedEvents: number
    rejectedRequests: number
    totalCustomers: number
}

// ============================================
// VENDOR DASHBOARD NAVIGATION
// ============================================

export type VendorDashboardSection =
    | 'overview'
    | 'create-request'
    | 'pending'
    | 'approved'
    | 'past-events'
    | 'profile'

// ============================================
// EVENT REQUEST FORM
// ============================================

// Data collected from the vendor while creating an event request.
export interface VendorEventRequestFormData {
    title: string
    category: EventCategory
    description: string
    image: string
    imageFileName?: string
    date: string
    startTime: string
    endTime: string
    venue: VendorVenue
    ticketCategories: VendorTicketCategory[]
}
