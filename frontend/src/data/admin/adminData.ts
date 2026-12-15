// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only.

import {
    vendorProfiles,
    vendorEventRequests,
    vendorEventStats,
} from '../vendor/vendorData'

import { events } from '../customer/events'

import { cities } from '../customer/cities'

import type {
    AdminVendor,
    AdminCustomer,
    AdminCustomerBooking,
    AdminActivity,
    AdminDashboardStats,
    AdminManagedEvent,
} from '../../types/admin/admin'

// ============================================
// VENDOR DATA
// ============================================

// Reuse existing vendor profiles and requests.
// No duplicate vendor records are maintained.

export const adminVendors: AdminVendor[] = vendorProfiles.map(
    (vendor) => ({
        id: vendor.id,
        businessName: vendor.businessName,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        registeredAt: vendor.registeredAt,
        status: 'Active',
        totalEvents: vendorEventRequests.filter(
            (request) => request.vendorId === vendor.id
        ).length,
    })
)

// ============================================
// EVENT REQUEST DATA
// ============================================

// Preserve complete vendor submissions, including
// venue details, ticket categories and approval status.

export const adminEventRequests = vendorEventRequests

// ============================================
// CUSTOMER DEMO DATA
// ============================================

// Fictional demonstration customers.
// Passwords and password hashes are never included.

export const adminCustomers: AdminCustomer[] = [
    {
        id: 'customer-001',
        fullName: 'Aarav Mehta',
        email: 'aarav.mehta@example.com',
        phone: '+91 9876543210',
        registeredAt: '2026-10-12T10:30:00.000Z',
        totalBookings: 3,
    },
    {
        id: 'customer-002',
        fullName: 'Ananya Sharma',
        email: 'ananya.sharma@example.com',
        phone: '+91 9876501234',
        registeredAt: '2026-10-18T09:15:00.000Z',
        totalBookings: 2,
    },
    {
        id: 'customer-003',
        fullName: 'Rohan Kapoor',
        email: 'rohan.kapoor@example.com',
        phone: '+91 9876512345',
        registeredAt: '2026-11-02T14:20:00.000Z',
        totalBookings: 1,
    },
    {
        id: 'customer-004',
        fullName: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '+91 9876523456',
        registeredAt: '2026-11-15T11:45:00.000Z',
        totalBookings: 2,
    },
    {
        id: 'customer-005',
        fullName: 'Kabir Malhotra',
        email: 'kabir.m@example.com',
        phone: '+91 9876534567',
        registeredAt: '2026-12-01T08:30:00.000Z',
        totalBookings: 1,
    },
]

// ============================================
// BOOKING DEMO DATA
// ============================================

// Admin-only demonstration records.
// These are separate from customer localStorage data.

export const adminBookings: AdminCustomerBooking[] = [
    {
        id: 'admin-booking-001',
        bookingReference: 'EVS-2026-001',
        customerId: 'customer-001',
        eventId: 'CON001',
        eventName: 'Karan Aujla',
        eventDate: '2026-12-19',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        ticketCount: 2,
        totalAmount: 2998,
        bookingDate: '2026-12-05',
        paymentStatus: 'Paid',
        status: 'Confirmed',
    },
    {
        id: 'admin-booking-002',
        bookingReference: 'EVS-2026-002',
        customerId: 'customer-002',
        eventId: 'MOV001',
        eventName: 'American Psycho',
        eventDate: '2027-01-05',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        ticketCount: 2,
        totalAmount: 500,
        bookingDate: '2026-12-06',
        paymentStatus: 'Paid',
        status: 'Confirmed',
    },
    {
        id: 'admin-booking-003',
        bookingReference: 'EVS-2026-003',
        customerId: 'customer-003',
        eventId: 'PRI001',
        eventName: 'Bollywood Night',
        eventDate: '2026-12-23',
        venue: 'EVENTSPACE Club',
        city: 'Bengaluru',
        ticketCount: 3,
        totalAmount: 2397,
        bookingDate: '2026-12-07',
        paymentStatus: 'Pending',
        status: 'Pending',
    },
    {
        id: 'admin-booking-004',
        bookingReference: 'EVS-2026-004',
        customerId: 'customer-004',
        eventId: 'CON003',
        eventName: 'Mitraz',
        eventDate: '2026-12-15',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        ticketCount: 2,
        totalAmount: 1998,
        bookingDate: '2026-12-08',
        paymentStatus: 'Paid',
        status: 'Confirmed',
    },
    {
        id: 'admin-booking-005',
        bookingReference: 'EVS-2026-005',
        customerId: 'customer-005',
        eventId: 'CON002',
        eventName: 'Kanye West',
        eventDate: '2027-02-05',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        ticketCount: 1,
        totalAmount: 2999,
        bookingDate: '2026-12-09',
        paymentStatus: 'Paid',
        status: 'Confirmed',
    },
]

// ============================================
// ADMIN EVENT MANAGEMENT
// ============================================

// Existing customer events are reused.
// Vendor request approval does not automatically
// publish an event in the customer catalogue.

export const adminEvents: AdminManagedEvent[] = events.map(
    (event) => ({
        event,
        description: 'Demo event managed by EVENTSPACE administration.',
        publicationStatus:
            event.status === 'Published'
                ? 'Published'
                : 'Unpublished',
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
    })
)

// ============================================
// RECENT ADMIN ACTIVITY
// ============================================

export const adminActivities: AdminActivity[] = [
    {
        id: 'activity-001',
        type: 'event_submitted',
        title: 'New event request',
        description: 'The Weeknd Live in Bengaluru was submitted.',
        timestamp: '2026-12-08T11:30:00.000Z',
    },
    {
        id: 'activity-002',
        type: 'vendor_registered',
        title: 'New vendor registered',
        description: 'Mehta Entertainment Group joined EVENTSPACE.',
        timestamp: '2026-09-05T09:15:00.000Z',
    },
    {
        id: 'activity-003',
        type: 'booking_created',
        title: 'New booking received',
        description: 'A customer booked tickets for Karan Aujla.',
        timestamp: '2026-12-05T12:00:00.000Z',
    },
    {
        id: 'activity-004',
        type: 'event_approved',
        title: 'Event request approved',
        description: 'AP Dhillon Live was approved.',
        timestamp: '2026-11-17T12:00:00.000Z',
    },
]

// ============================================
// DASHBOARD STATISTICS
// ============================================

export const adminDashboardStats: AdminDashboardStats = {
    totalVendors: adminVendors.length,
    totalCustomers: adminCustomers.length,
    totalEvents: adminEvents.length,
    totalBookings: adminBookings.length,
    pendingRequests: adminEventRequests.filter(
        (request) => request.status === 'Pending'
    ).length,
    approvedRequests: adminEventRequests.filter(
        (request) => request.status === 'Approved'
    ).length,
}

// ============================================
// CITY DATA
// ============================================

export const adminCities = cities

// ============================================
// VENDOR EVENT STATISTICS
// ============================================

export const adminVendorEventStats = vendorEventStats
