// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only.

import type { Event } from '../../types/customer/event'
import type { EventDetails } from '../../types/customer/eventDetails'

// Fictional addresses and ticket information for frontend development.
// These values will eventually come from the backend.
const DEMO_EVENT_ADDRESS =
    'Outer Ring Road, Mahadevapura, Bengaluru, Karnataka – 560048'

function getDemoDescription(event: Event): string {
    switch (event.category) {
        case 'Movie':
            return `Enjoy ${event.title} on the big screen. Experience the film in a comfortable theatre environment with an unforgettable cinematic experience.`

        case 'Concert':
            return `Get ready for an unforgettable live performance by ${event.title}. Experience great music, an energetic atmosphere and an exciting evening with fellow fans.`

        case 'Private Event':
            return `Join ${event.title} for an exciting celebration. Enjoy a memorable atmosphere, entertainment and an evening filled with special experiences.`
    }
}

function getDemoTicketCategories(event: Event) {
    switch (event.category) {
        case 'Movie':
            return [
                {
                    id: `${event.id}-standard`,
                    name: 'Standard',
                    description: 'Standard theatre seating.',
                    price: event.price,
                    availableQuantity: 100,
                },
                {
                    id: `${event.id}-premium`,
                    name: 'Premium',
                    description: 'Premium theatre seating.',
                    price: event.price + 100,
                    availableQuantity: 40,
                },
            ]

        case 'Concert':
            return [
                {
                    id: `${event.id}-general`,
                    name: 'General Admission',
                    description: 'General concert entry.',
                    price: event.price,
                    availableQuantity: 500,
                },
                {
                    id: `${event.id}-vip`,
                    name: 'VIP',
                    description: 'Premium concert entry.',
                    price: event.price + 1500,
                    availableQuantity: 100,
                },
            ]

        case 'Private Event':
            return [
                {
                    id: `${event.id}-regular`,
                    name: 'Regular',
                    description: 'Standard event entry.',
                    price: event.price,
                    availableQuantity: 200,
                },
                {
                    id: `${event.id}-premium`,
                    name: 'Premium',
                    description: 'Premium event entry.',
                    price: event.price + 500,
                    availableQuantity: 50,
                },
            ]
    }
}

export function getDemoEventDetails(
    event: Event
): EventDetails {
    return {
        eventId: event.id,
        description: getDemoDescription(event),
        address: DEMO_EVENT_ADDRESS,
        termsAndConditions: [
            'All ticket prices shown are fictional demonstration prices.',
            'Tickets are subject to availability.',
            'Please arrive at the venue before the event begins.',
            'Entry is subject to the event organiser’s rules.',
            'A valid booking confirmation may be required for entry.',
        ],
        ticketCategories: getDemoTicketCategories(event),
    }
}
