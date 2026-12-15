// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only.

import type {
    BookingDraft,
    CustomerBooking,
} from '../../types/customer/booking'

export type {
    BookingStatus,
    BookingTicket,
    CustomerBooking,
    BookingDraft,
} from '../../types/customer/booking'

const BOOKINGS_STORAGE_KEY = 'eventspace_customer_bookings'
const BOOKING_DRAFT_STORAGE_KEY = 'eventspace_booking_draft'

function getStoredBookings(): CustomerBooking[] {
    try {
        const stored = localStorage.getItem(BOOKINGS_STORAGE_KEY)

        if (!stored) return []

        const parsed: unknown = JSON.parse(stored)

        return Array.isArray(parsed) ? parsed as CustomerBooking[] : []
    } catch {
        return []
    }
}

function saveStoredBookings(bookings: CustomerBooking[]) {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings))
}

function getDate(dayOffset: number): string {
    const date = new Date()
    date.setDate(date.getDate() + dayOffset)

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
}

// Existing fictional bookings retained for demonstration.
function getSeedBookings(userId: string): CustomerBooking[] {
    return [
        {
            id: 'booking-001',
            userId,
            eventName: 'The Weeknd - Live in Concert',
            category: 'Concert',
            venue: 'DY Patil Stadium',
            city: 'Mumbai',
            eventDate: getDate(20),
            bookingDate: getDate(-5),
            ticketCount: 2,
            totalAmount: 5998,
            bookingStatus: 'CONFIRMED',
            bookingReference: 'EVS-2026-001',
        },
        {
            id: 'booking-002',
            userId,
            eventName: 'The Dark Knight',
            category: 'Movie',
            venue: 'PVR Cinemas',
            city: 'Bengaluru',
            eventDate: getDate(-15),
            bookingDate: getDate(-25),
            ticketCount: 2,
            totalAmount: 650,
            bookingStatus: 'COMPLETED',
            bookingReference: 'EVS-2026-002',
        },
        {
            id: 'booking-003',
            userId,
            eventName: 'Bollywood Night',
            category: 'Private Event',
            venue: 'Grand Ballroom',
            city: 'Delhi',
            eventDate: getDate(35),
            bookingDate: getDate(-2),
            ticketCount: 3,
            totalAmount: 4500,
            bookingStatus: 'CONFIRMED',
            bookingReference: 'EVS-2026-003',
        },
    ]
}

export function getDemoBookings(userId: string): CustomerBooking[] {
    const savedBookings = getStoredBookings().filter(
        (booking) => booking.userId === userId
    )

    return [...getSeedBookings(userId), ...savedBookings]
}

export function saveBookingDraft(draft: BookingDraft) {
    sessionStorage.setItem(
        BOOKING_DRAFT_STORAGE_KEY,
        JSON.stringify(draft)
    )
}

export function getBookingDraft(userId: string): BookingDraft | null {
    try {
        const stored = sessionStorage.getItem(BOOKING_DRAFT_STORAGE_KEY)

        if (!stored) return null

        const draft = JSON.parse(stored) as BookingDraft

        return draft.userId === userId ? draft : null
    } catch {
        return null
    }
}

export function clearBookingDraft() {
    sessionStorage.removeItem(BOOKING_DRAFT_STORAGE_KEY)
}

export function createDemoBooking(
    draft: BookingDraft,
    paymentMethod: string
): CustomerBooking {
    const storedBookings = getStoredBookings()
    const ticketCount = draft.tickets.reduce(
        (total, ticket) => total + ticket.quantity,
        0
    )

    const booking: CustomerBooking = {
        id: `booking-${Date.now()}`,
        userId: draft.userId,
        eventName: '',
        category: 'Movie',
        venue: '',
        city: '',
        eventDate: '',
        bookingDate: getDate(0),
        ticketCount,
        totalAmount: draft.totalAmount,
        bookingStatus: 'CONFIRMED',
        bookingReference: `EVS-${Date.now().toString().slice(-8)}`,
        ticketItems: draft.tickets,
        paymentMethod,
        paymentStatus: 'PAID',
    }

    // Event information is supplied by the checkout page before saving.
    const completedBooking = booking

    saveStoredBookings([...storedBookings, completedBooking])
    clearBookingDraft()

    return completedBooking
}

export function saveCompletedDemoBooking(
    draft: BookingDraft,
    event: {
        title: string
        category: CustomerBooking['category']
        venue: string
        city: string
        date: string
    },
    paymentMethod: string
): CustomerBooking {
    const storedBookings = getStoredBookings()

    const booking: CustomerBooking = {
        id: `booking-${Date.now()}`,
        userId: draft.userId,
        eventName: event.title,
        category: event.category,
        venue: event.venue,
        city: event.city,
        eventDate: event.date,
        bookingDate: getDate(0),
        ticketCount: draft.tickets.reduce(
            (total, ticket) => total + ticket.quantity,
            0
        ),
        totalAmount: draft.totalAmount,
        bookingStatus: 'CONFIRMED',
        bookingReference: `EVS-${Date.now().toString().slice(-8)}`,
        ticketItems: draft.tickets,
        paymentMethod,
        paymentStatus: 'PAID',
    }

    saveStoredBookings([...storedBookings, booking])
    clearBookingDraft()

    return booking
}
