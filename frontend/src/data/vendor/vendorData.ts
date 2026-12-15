// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only.

import type {
    VendorProfile,
    VendorEventRequest,
    VendorEventStats,
} from '../../types/vendor/vendor'

// Reuse existing event poster assets from the project.
import weekndPoster from '../../assets/events/concerts/The Weeknd.jpg'
import aujlaPoster from '../../assets/events/concerts/Aujla.jpg'
import mitrazPoster from '../../assets/events/concerts/Mitraz.jpg'
import garbaPoster from '../../assets/events/private-events/Gujarati Garba Night _ Grand Navaratri Celebration.jpg'
import bollywoodPoster from '../../assets/events/private-events/bollywood night.jpg'

// ============================================
// DEMO VENDOR IDENTIFICATION
// ============================================

// Temporary vendor ID used while developing the dashboard.
// Later, this will come from the authenticated backend user.
export const demoVendorId = 'vendor-001'

// ============================================
// VENDOR PROFILES
// ============================================

// Sample vendor accounts for frontend development.
// No passwords or password hashes are stored here.
export const vendorProfiles: VendorProfile[] = [
    {
        id: 'vendor-001',
        ownerName: 'Arav Sharma',
        businessName: 'Arav Events and Entertainment',
        email: 'arav.events@example.com',
        phone: '+91 9876543210',
        businessDescription:
            'An event management company specializing in concerts and live entertainment.',
        registeredAt: '2026-08-12T10:30:00.000Z',
    },
    {
        id: 'vendor-002',
        ownerName: 'Rohan Mehta',
        businessName: 'Mehta Entertainment Group',
        email: 'rohan.mehta@example.com',
        phone: '+91 9876501234',
        businessDescription:
            'A business organizing cultural festivals and private entertainment events.',
        registeredAt: '2026-09-05T09:15:00.000Z',
    },
]

// ============================================
// VENDOR EVENT REQUESTS
// ============================================

// Centralized sample requests covering all approval states.
// Requests belong to individual vendors through vendorId.
export const vendorEventRequests: VendorEventRequest[] = [
    // ----------------------------------------
    // PENDING REQUEST
    // ----------------------------------------
    {
        id: 'request-001',
        vendorId: 'vendor-001',

        title: 'The Weeknd Live in Bengaluru',
        category: 'Concert',
        description:
            'A large-scale live music experience featuring an international music performance.',

        image: weekndPoster,
        imageFileName: 'The Weeknd.jpg',

        date: '2027-02-20',
        startTime: '18:00',
        endTime: '22:00',

        venue: {
            venueName: 'Bengaluru International Exhibition Centre',
            venueType: 'Convention Centre',
            city: 'Bengaluru',
            address: 'Tumkur Road, Bengaluru, Karnataka',
            capacity: 12000,
        },

        ticketCategories: [
            {
                id: 'ticket-001',
                name: 'General Admission',
                description: 'Standard concert entry.',
                price: 1999,
                quantity: 5000,
            },
            {
                id: 'ticket-002',
                name: 'Premium',
                description: 'Premium viewing section.',
                price: 3999,
                quantity: 3000,
            },
            {
                id: 'ticket-003',
                name: 'VIP',
                description: 'Exclusive VIP viewing section.',
                price: 7999,
                quantity: 1000,
            },
        ],

        status: 'Pending',
        publicationStatus: 'Not Published',
        submittedAt: '2026-12-08T11:30:00.000Z',
    },

    // ----------------------------------------
    // APPROVED AND PUBLISHED EVENT
    // ----------------------------------------
    {
        id: 'request-002',
        vendorId: 'vendor-001',

        title: 'AP Dhillon Live',
        category: 'Concert',
        description:
            'A live concert featuring popular Punjabi music and performances.',

        image: aujlaPoster,
        imageFileName: 'Aujla.jpg',

        date: '2027-01-18',
        startTime: '17:30',
        endTime: '22:00',

        venue: {
            venueName: 'Palace Grounds',
            venueType: 'Open Air',
            city: 'Bengaluru',
            address: 'Jayamahal Road, Bengaluru, Karnataka',
            capacity: 10000,
        },

        ticketCategories: [
            {
                id: 'ticket-004',
                name: 'Silver',
                price: 1499,
                quantity: 4000,
            },
            {
                id: 'ticket-005',
                name: 'Gold',
                price: 2999,
                quantity: 3000,
            },
            {
                id: 'ticket-006',
                name: 'Platinum',
                price: 5999,
                quantity: 1000,
            },
        ],

        status: 'Approved',
        publicationStatus: 'Published',
        submittedAt: '2026-11-15T09:00:00.000Z',
        reviewedAt: '2026-11-17T12:00:00.000Z',
        adminRemarks: 'Event approved and published.',
    },

    // ----------------------------------------
    // REJECTED REQUEST
    // ----------------------------------------
    {
        id: 'request-003',
        vendorId: 'vendor-001',

        title: 'Mitraz Acoustic Night',
        category: 'Concert',
        description:
            'An intimate acoustic music evening featuring live performances.',

        image: mitrazPoster,
        imageFileName: 'Mitraz.jpg',

        date: '2027-03-12',
        startTime: '19:00',
        endTime: '22:00',

        venue: {
            venueName: 'Indiranagar Music Hall',
            venueType: 'Auditorium',
            city: 'Bengaluru',
            address: 'Indiranagar, Bengaluru, Karnataka',
            capacity: 800,
        },

        ticketCategories: [
            {
                id: 'ticket-007',
                name: 'Standard',
                price: 799,
                quantity: 500,
            },
            {
                id: 'ticket-008',
                name: 'Premium',
                price: 1499,
                quantity: 200,
            },
        ],

        status: 'Rejected',
        publicationStatus: 'Not Published',
        submittedAt: '2026-11-20T14:00:00.000Z',
        reviewedAt: '2026-11-22T10:00:00.000Z',
        adminRemarks:
            'Please provide the required venue permission documents before resubmitting.',
    },

    // ----------------------------------------
    // PAST EVENT
    // ----------------------------------------
    {
        id: 'request-004',
        vendorId: 'vendor-001',

        title: 'Grand Garba Night',
        category: 'Private Event',
        description:
            'A cultural Garba celebration featuring traditional music and dance.',

        image: garbaPoster,
        imageFileName: 'Gujarati Garba Night.jpg',

        date: '2026-10-15',
        startTime: '18:00',
        endTime: '23:00',

        venue: {
            venueName: 'Bengaluru Palace Grounds',
            venueType: 'Open Air',
            city: 'Bengaluru',
            address: 'Jayamahal Road, Bengaluru, Karnataka',
            capacity: 5000,
        },

        ticketCategories: [
            {
                id: 'ticket-009',
                name: 'Regular',
                price: 499,
                quantity: 3000,
            },
            {
                id: 'ticket-010',
                name: 'Couple Pass',
                price: 899,
                quantity: 1000,
            },
        ],

        status: 'Approved',
        publicationStatus: 'Published',
        submittedAt: '2026-08-20T10:00:00.000Z',
        reviewedAt: '2026-08-23T11:00:00.000Z',
        adminRemarks: 'Approved and published successfully.',
    },

    // ----------------------------------------
    // SECOND VENDOR SAMPLE REQUEST
    // ----------------------------------------
    {
        id: 'request-005',
        vendorId: 'vendor-002',

        title: 'Bollywood Night',
        category: 'Private Event',
        description:
            'An entertainment evening featuring Bollywood music and dance.',

        image: bollywoodPoster,
        imageFileName: 'bollywood night.jpg',

        date: '2027-01-30',
        startTime: '18:30',
        endTime: '23:00',

        venue: {
            venueName: 'Hyderabad Convention Centre',
            venueType: 'Convention Centre',
            city: 'Hyderabad',
            address: 'HITEC City, Hyderabad, Telangana',
            capacity: 4000,
        },

        ticketCategories: [
            {
                id: 'ticket-011',
                name: 'Regular',
                price: 999,
                quantity: 2000,
            },
            {
                id: 'ticket-012',
                name: 'VIP',
                price: 2499,
                quantity: 500,
            },
        ],

        status: 'Pending',
        publicationStatus: 'Not Published',
        submittedAt: '2026-12-10T12:00:00.000Z',
    },
]

// ============================================
// EVENT PERFORMANCE STATISTICS
// ============================================

// Sample performance information for approved events.
// In the real application, these figures will be calculated
// from actual booking records in the database.
export const vendorEventStats: VendorEventStats[] = [
    {
        eventId: 'request-002',
        totalCustomers: 650,
        ticketsSold: 820,
    },
    {
        eventId: 'request-004',
        totalCustomers: 1200,
        ticketsSold: 1650,
    },
]

// ============================================
// HELPER FUNCTIONS
// ============================================

// Returns requests belonging to a particular vendor.
// This keeps vendor data separate in the frontend prototype.
export function getVendorRequests(vendorId: string) {
    return vendorEventRequests.filter(
        (request) => request.vendorId === vendorId
    )
}

// Returns the profile belonging to a particular vendor.
export function getVendorProfile(vendorId: string) {
    return vendorProfiles.find(
        (vendor) => vendor.id === vendorId
    ) ?? null
}

// Returns the total customer count across a vendor's events.
export function getVendorCustomerCount(vendorId: string) {
    const vendorRequests = getVendorRequests(vendorId)

    return vendorRequests.reduce((total, request) => {
        const eventStats = vendorEventStats.find(
            (stats) => stats.eventId === request.id
        )

        return total + (eventStats?.totalCustomers ?? 0)
    }, 0)
}
