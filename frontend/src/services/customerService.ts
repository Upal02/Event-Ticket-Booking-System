// API calls for the customer side of the app: the public event catalogue
// (no login needed) and the customer's own profile, bookings and wishlist.
import api, { request } from './api'
import type { AuthUser } from './authService'
import type { City } from '../types/customer/city'
import type { Event, EventCategory } from '../types/customer/event'
import type { EventDetails } from '../types/customer/eventDetails'
import type { CustomerBooking } from '../types/customer/booking'

// ============================================
// PUBLIC CATALOGUE
// ============================================

export const getCities = async () =>
    (await request<{ cities: City[] }>(api.get('/cities'))).cities

export interface EventQuery {
    city?: string
    category?: EventCategory
    search?: string
}

export const getEvents = async (params: EventQuery = {}) =>
    (await request<{ events: Event[] }>(api.get('/events', { params }))).events

export const getEventDetails = (eventId: string) =>
    request<{ event: Event; details: EventDetails }>(api.get(`/events/${eventId}`))

// ============================================
// PROFILE
// ============================================

export const updateCustomerProfile = async (profile: {
    fullName: string
    email: string
    phone: string
}) => (await request<{ user: AuthUser }>(api.put('/customer/profile', profile))).user

// ============================================
// BOOKINGS AND SIMULATED PAYMENT
// ============================================

export interface CreateBookingRequest {
    eventId: string
    tickets: { ticketCategoryId: string; quantity: number }[]
    contactName: string
    contactEmail: string
    contactPhone: string
}

// Booking is two steps: createBooking returns a PENDING booking, then
// payForBooking confirms it. Prices are always calculated by the server.
export const getMyBookings = async () =>
    (await request<{ bookings: CustomerBooking[] }>(api.get('/customer/bookings'))).bookings

// Accepts a booking ID or booking reference.
export const getMyBooking = async (idOrReference: string) =>
    (await request<{ booking: CustomerBooking }>(
        api.get(`/customer/bookings/${encodeURIComponent(idOrReference)}`),
    )).booking

export const createBooking = async (booking: CreateBookingRequest) =>
    (await request<{ booking: CustomerBooking }>(api.post('/customer/bookings', booking))).booking

// Demo payment: simulateFailure exercises the failed-payment path.
export const payForBooking = async (
    bookingId: string,
    paymentMethod: string,
    simulateFailure = false,
) =>
    (await request<{ booking: CustomerBooking }>(
        api.post(`/customer/bookings/${bookingId}/pay`, { paymentMethod, simulateFailure }),
    )).booking

// ============================================
// WISHLIST
// ============================================

// Each call returns the full updated wishlist.
export const getWishlist = async () =>
    (await request<{ events: Event[] }>(api.get('/customer/wishlist'))).events

export const addToWishlist = async (eventId: string) =>
    (await request<{ events: Event[] }>(api.post(`/customer/wishlist/${eventId}`))).events

export const removeFromWishlist = async (eventId: string) =>
    (await request<{ events: Event[] }>(api.delete(`/customer/wishlist/${eventId}`))).events
