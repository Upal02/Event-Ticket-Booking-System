// Types for the admin console. Several reuse the vendor and customer types
// so admin screens and the API share one shape.

import type {
    Event,
    EventCategory,
    EventStatus,
} from '../customer/event'

import type {
    VendorEventRequest as VendorSubmittedEventRequest,
    EventRequestStatus,
    EventPublicationStatus as VendorPublicationStatus,
} from '../vendor/vendor'

// ============================================
// VENDOR MANAGEMENT
// ============================================

export type VendorStatus =
    | 'Active'
    | 'Inactive'
    | 'Suspended'

export interface AdminVendor {
    id: string
    businessName: string
    ownerName: string
    email: string
    phone: string
    registeredAt: string
    status: VendorStatus
    totalEvents: number
}

// ============================================
// VENDOR EVENT REQUEST MANAGEMENT
// ============================================

// Reuse the complete Vendor request interface.
// This preserves venue, ticket categories, pricing,
// poster, approval and publication information.

export type VendorEventRequest =
    VendorSubmittedEventRequest

export type VendorRequestStatus = EventRequestStatus

export type EventPublicationStatus = VendorPublicationStatus

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

export interface AdminCustomer {
    id: string
    fullName: string
    email: string
    phone: string
    registeredAt: string
    totalBookings: number
}

// ============================================
// BOOKING MANAGEMENT
// ============================================

export type AdminBookingStatus =
    | 'Confirmed'
    | 'Pending'
    | 'Cancelled'
    | 'Completed'

export type AdminPaymentStatus =
    | 'Paid'
    | 'Pending'
    | 'Refunded'

export interface AdminCustomerBooking {
    id: string
    bookingReference: string
    customerId: string
    eventId: string
    eventName: string
    eventDate: string
    venue: string
    city: string
    ticketCount: number
    totalAmount: number
    bookingDate: string
    paymentStatus: AdminPaymentStatus
    status: AdminBookingStatus
}

// ============================================
// EVENT MANAGEMENT
// ============================================

// Reuse the customer event model to maintain
// compatibility with the customer event catalogue.

export type AdminEvent = Event

export interface AdminEventFormData {
    title: string
    category: EventCategory
    image: string
    description: string
    date: string
    time: string
    venue: string
    city: string
    price: number
    status: EventStatus
}

// ============================================
// ADMIN-MANAGED EVENTS
// ============================================

export interface AdminManagedEvent {
    event: AdminEvent
    description: string
    publicationStatus: EventPublicationStatus
    createdAt: string
    updatedAt: string
}

// ============================================
// DASHBOARD NAVIGATION
// ============================================

export type AdminDashboardSection =
    | 'overview'
    | 'vendors'
    | 'requests'
    | 'customers'
    | 'bookings'
    | 'events'

// ============================================
// DASHBOARD STATISTICS
// ============================================

export interface AdminDashboardStats {
    totalVendors: number
    totalCustomers: number
    totalEvents: number
    totalBookings: number
    pendingRequests: number
    approvedRequests: number
}

// ============================================
// DASHBOARD RECENT ACTIVITY
// ============================================

export type AdminActivityType =
    | 'vendor_registered'
    | 'event_submitted'
    | 'event_approved'
    | 'event_rejected'
    | 'booking_created'
    | 'booking_cancelled'

export interface AdminActivity {
    id: string
    type: AdminActivityType
    title: string
    description: string
    timestamp: string
}
