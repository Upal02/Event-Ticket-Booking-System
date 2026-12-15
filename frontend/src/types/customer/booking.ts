// Booking shapes returned by the bookings API (see toBooking in the backend
// mappers) plus BookingDraft, the client-side summary built during checkout.

import type { EventCategory } from './event'

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'

export type BookingPaymentStatus = 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED'

export interface BookingTicket {
    ticketCategoryId: string
    ticketName: string
    quantity: number
    unitPrice: number
    totalPrice: number
}

export interface CustomerBooking {
    id: string
    userId: string
    eventName: string
    category: EventCategory
    venue: string
    city: string
    eventDate: string
    bookingDate: string
    ticketCount: number
    totalAmount: number
    bookingStatus: BookingStatus
    bookingReference: string
    ticketItems?: BookingTicket[]
    paymentMethod?: string
    paymentStatus?: BookingPaymentStatus
    eventId?: string
    eventTime?: string
    image?: string
    subtotal?: number
    convenienceFee?: number
    customerName?: string
    customerEmail?: string
}

export interface BookingDraft {
    eventId: string
    userId: string
    tickets: BookingTicket[]
    subtotal: number
    convenienceFee: number
    totalAmount: number
}
