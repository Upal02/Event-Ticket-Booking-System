// Single source of truth for every URL in the app. Use these constants in
// routes, <Link>s and navigate() calls instead of hard-coded strings.
// Paths with :params need the value substituted before navigating.
export const ROUTES = {
    auth: {
        verifyOtp: '/signup/verify-otp',
    },

    customer: {
        login: '/',
        signup: '/signup/customer',
        forgotPassword: '/forgot-password',
        cities: '/customer/cities',
        dashboard: '/customer/dashboard',
        events: '/customer/events',
        eventDetails: '/customer/events/:eventId',
        ticketSelection: '/customer/events/:eventId/tickets',
        bookingSummary: '/customer/events/:eventId/summary',
        checkout: '/customer/events/:eventId/checkout',
        bookingConfirmation: '/customer/booking-confirmation/:bookingReference',
        search: '/customer/search',
        bookings: '/customer/bookings',
        bookingDetails: '/customer/bookings/:bookingId',
        wishlist: '/customer/wishlist',
        profile: '/customer/profile',
        settings: '/customer/settings',
    },

    vendor: {
        login: '/login/vendor',
        signup: '/signup/vendor',
        dashboard: '/vendor/dashboard',
        events: '/vendor/events',
        createEvent: '/vendor/events/create',
        editEvent: '/vendor/events/:eventId/edit',
        bookings: '/vendor/bookings',
        venues: '/vendor/venues',
        analytics: '/vendor/analytics',
        profile: '/vendor/profile',
    },

    admin: {
        login: '/login/admin',
        dashboard: '/admin/dashboard',
        customers: '/admin/customers',
        vendors: '/admin/vendors',
        events: '/admin/events',
        bookings: '/admin/bookings',
        categories: '/admin/categories',
        reports: '/admin/reports',
        settings: '/admin/settings',
    },
} as const
