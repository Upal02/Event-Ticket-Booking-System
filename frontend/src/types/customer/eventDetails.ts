
export interface EventTicketCategory {
    id: string
    name: string
    description: string
    price: number
    availableQuantity: number
}

export interface EventDetails {
    eventId: string
    description: string
    address: string
    termsAndConditions: string[]
    ticketCategories: EventTicketCategory[]
}
