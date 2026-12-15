// Card-level event data used across customer and admin screens.
// `price` is the lowest ticket price ("from" price).

export type EventCategory = 'Movie' | 'Concert' | 'Private Event'

export type EventStatus = 'Published' | 'Draft' | 'Cancelled'

export interface Event {
    id: string
    title: string
    category: EventCategory
    image: string
    date: string
    time: string
    venue: string
    city: string
    price: number
    status: EventStatus
    // Provided by the API.
    vendorId?: string | null
    requestId?: string | null
    availableTickets?: number
}