import api, { request } from './api'
import type { Event, EventStatus } from '../types/customer/event'
import type { CustomerBooking } from '../types/customer/booking'
import type { VendorEventRequest, VendorProfile } from '../types/vendor/vendor'

// API calls for the admin console (/api/admin). Every endpoint requires an
// ADMIN session; the backend enforces this, the UI only hides the pages.

export type AccountStatus = 'Active' | 'Inactive' | 'Suspended'

export interface AdminCustomerRecord {
    id: string
    fullName: string
    email: string
    phone: string
    createdAt: string
    status: AccountStatus
    totalBookings: number
    totalSpent: number
}

export interface AdminStats {
    totalCustomers: number
    totalVendors: number
    totalEvents: number
    publishedEvents: number
    totalBookings: number
    confirmedBookings: number
    ticketsSold: number
    totalRevenue: number
    pendingRequests: number
    approvedRequests: number
    rejectedRequests: number
}

export type AdminEventInput = Omit<Event, 'id'> & { description?: string }

// Dashboard
export const getAdminStats = async () =>
    (await request<{ stats: AdminStats }>(api.get('/admin/stats'))).stats

// Customers
export const getAdminCustomers = async () =>
    (await request<{ customers: AdminCustomerRecord[] }>(api.get('/admin/customers'))).customers

export const setCustomerStatus = (userId: string, status: AccountStatus) =>
    request<{ id: string; status: AccountStatus }>(api.patch(`/admin/customers/${userId}/status`, { status }))

// Vendors
export const getAdminVendors = async () =>
    (await request<{ vendors: VendorProfile[] }>(api.get('/admin/vendors'))).vendors

export const setVendorStatus = (userId: string, status: AccountStatus) =>
    request<{ id: string; status: AccountStatus }>(api.patch(`/admin/vendors/${userId}/status`, { status }))

// Event requests
// Review (approve/reject) and publication are separate steps: an approved
// request only becomes a live event once it is published.
export const getAdminRequests = async () =>
    (await request<{ requests: VendorEventRequest[] }>(api.get('/admin/requests'))).requests

export const reviewRequest = async (
    requestId: string,
    decision: 'Approved' | 'Rejected',
    adminRemarks?: string,
) =>
    (await request<{ request: VendorEventRequest }>(
        api.patch(`/admin/requests/${requestId}/review`, { decision, adminRemarks }),
    )).request

export const setRequestPublication = async (
    requestId: string,
    publicationStatus: 'Published' | 'Unpublished',
) =>
    (await request<{ event: Event | null }>(
        api.patch(`/admin/requests/${requestId}/publication`, { publicationStatus }),
    )).event

// Events
export const getAdminEvents = async () =>
    (await request<{ events: Event[] }>(api.get('/admin/events'))).events

// Picks only the fields the backend accepts (it rejects unknown ones) and
// makes sure price is sent as a number even if a form stored it as text.
const toEventPayload = (event: AdminEventInput) => ({
    title: event.title,
    category: event.category,
    image: event.image,
    description: event.description,
    date: event.date,
    time: event.time,
    venue: event.venue,
    city: event.city,
    price: Number(event.price),
    status: event.status,
})

export const createAdminEvent = async (event: AdminEventInput) =>
    (await request<{ event: Event }>(api.post('/admin/events', toEventPayload(event)))).event

export const updateAdminEvent = async (eventId: string, event: AdminEventInput) =>
    (await request<{ event: Event }>(api.put(`/admin/events/${eventId}`, toEventPayload(event)))).event

export const setAdminEventStatus = async (eventId: string, status: EventStatus) =>
    (await request<{ event: Event }>(api.patch(`/admin/events/${eventId}/status`, { status }))).event

// Events that already have bookings are cancelled instead of deleted;
// check `deleted` in the result.
export const deleteAdminEvent = (eventId: string) =>
    request<{ deleted: boolean; deactivated: boolean }>(api.delete(`/admin/events/${eventId}`))

// Bookings
export const getAdminBookings = async () =>
    (await request<{ bookings: CustomerBooking[] }>(api.get('/admin/bookings'))).bookings

export const cancelAdminBooking = async (bookingId: string) =>
    (await request<{ booking: CustomerBooking }>(api.patch(`/admin/bookings/${bookingId}/cancel`))).booking
