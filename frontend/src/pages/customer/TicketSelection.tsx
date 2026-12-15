// Booking journey step 1: choose quantities per ticket category. Quantities
// live in Redux (bookingSlice) and are capped at what is still available.
// Continuing saves a booking draft and opens the summary page.

import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'

import type { RootState, AppDispatch } from '../../store/store'
import {
    setTicketQuantity,
    saveBookingDraft,
} from '../../store/bookingSlice'

import { fetchEventDetails } from '../../store/eventSlice'
import { ROUTES } from '../../routes/routePaths'
import type { BookingTicket } from '../../types/customer/booking'

// Retrieves the currently logged-in customer ID.
function getCustomerId(): string | null {
    try {
        const stored = localStorage.getItem('eventspace_user')
        if (!stored) return null

        const user = JSON.parse(stored) as {
            id?: string
            role?: string
        }

        return user.role === 'CUSTOMER' && user.id ? user.id : null
    } catch {
        return null
    }
}

// Formats amounts in Indian Rupees.
function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

function TicketSelection() {
    const { eventId } = useParams<{ eventId: string }>()
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()

    // Read the current booking state from Redux.
    const booking = useSelector((state: RootState) => state.booking)

    // Event and live ticket availability loaded from the backend.
    const event = useSelector((state: RootState) =>
        state.event.events.find(
            (item) => item.id === eventId && item.status === 'Published'
        )
    )
    const details = useSelector((state: RootState) =>
        eventId ? state.event.detailsById[eventId] : undefined
    )
    const eventLoading = useSelector((state: RootState) => state.event.loading)

    // Always refresh availability when entering ticket selection.
    useEffect(() => {
        if (eventId) {
            void dispatch(fetchEventDetails(eventId))
        }
    }, [dispatch, eventId])

    const customerId = getCustomerId()

    // Prevent quantities from a previously selected event being displayed.
    const quantities =
        booking.eventId === event?.id ? booking.quantities : {}

    if (!event || !details || !customerId) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">
                        {!customerId
                            ? 'Please sign in'
                            : eventLoading
                                ? 'Loading tickets...'
                                : 'Event not found'}
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.customer.dashboard)}
                        className="mt-6 rounded-full bg-[#B4233B] px-6 py-3 text-sm font-semibold"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </main>
        )
    }

    // Build the selected ticket list from Redux quantities.
    const selectedTickets: BookingTicket[] = details.ticketCategories
        .filter((ticket) => (quantities[ticket.id] ?? 0) > 0)
        .map((ticket) => {
            const quantity = quantities[ticket.id]

            return {
                ticketCategoryId: ticket.id,
                ticketName: ticket.name,
                quantity,
                unitPrice: ticket.price,
                totalPrice: ticket.price * quantity,
            }
        })

    // Calculate the subtotal from the selected tickets.
    const subtotal = selectedTickets.reduce(
        (total, ticket) => total + ticket.totalPrice,
        0
    )

    // Convenience fee of 2% (the backend recalculates the final amount).
    const convenienceFee =
        selectedTickets.length > 0 ? Math.round(subtotal * 0.02) : 0

    // Calculate the total payable amount.
    const totalAmount = subtotal + convenienceFee

    // Update ticket quantity directly in the Redux store.
    const updateQuantity = (
        ticketId: string,
        value: number,
        maximum: number
    ) => {
        const safeQuantity = Math.max(0, Math.min(value, maximum))

        dispatch(
            setTicketQuantity({
                eventId: event.id,
                ticketId,
                quantity: safeQuantity,
            })
        )
    }

    // Save the current selection in Redux before navigating to the summary.
    const continueToSummary = () => {
        if (selectedTickets.length === 0) return

        dispatch(
            saveBookingDraft({
                eventId: event.id,
                userId: customerId,
                tickets: selectedTickets,
                subtotal,
                convenienceFee,
                totalAmount,
            })
        )

        navigate(`${ROUTES.customer.events}/${event.id}/summary`)
    }

    return (
        <main className="min-h-dvh bg-[#0B0B10] px-5 py-8 text-[#F5F0F1] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">
                <header className="flex items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.customer.dashboard)}
                        className="text-xl font-extrabold tracking-[0.12em]"
                    >
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(`${ROUTES.customer.events}/${event.id}`)
                        }
                        className="rounded-full border border-white/10 px-4 py-2 text-sm text-[#D8C8CC]"
                    >
                        ← Event Details
                    </button>
                </header>

                <section className="mt-12">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05268]">
                        Booking · Step 1 of 3
                    </p>

                    <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                        Select Your Tickets
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        {event.title} · {event.city} · {event.date}
                    </p>
                </section>

                <section className="mt-9 space-y-4">
                    {details.ticketCategories.map((ticket) => {
                        const quantity = quantities[ticket.id] ?? 0

                        return (
                            <article
                                key={ticket.id}
                                className="flex flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 sm:flex-row sm:items-center"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {ticket.name}
                                    </h2>

                                    <p className="mt-2 text-sm text-[#998A90]">
                                        {ticket.description}
                                    </p>

                                    <p className="mt-3 text-xl font-extrabold text-[#F0B8C1]">
                                        {formatCurrency(ticket.price)}
                                    </p>

                                    <p className="mt-1 text-xs text-[#998A90]">
                                        Demo availability: {ticket.availableQuantity}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateQuantity(
                                                ticket.id,
                                                quantity - 1,
                                                ticket.availableQuantity
                                            )
                                        }
                                        disabled={quantity === 0}
                                        className="h-10 w-10 rounded-full border border-white/15 text-xl disabled:opacity-30"
                                        aria-label={`Remove one ${ticket.name} ticket`}
                                    >
                                        −
                                    </button>

                                    <span className="w-6 text-center text-lg font-bold">
                                        {quantity}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateQuantity(
                                                ticket.id,
                                                quantity + 1,
                                                ticket.availableQuantity
                                            )
                                        }
                                        disabled={
                                            quantity >= ticket.availableQuantity
                                        }
                                        className="h-10 w-10 rounded-full bg-[#B4233B] text-xl transition hover:bg-[#E05268] disabled:opacity-30"
                                        aria-label={`Add one ${ticket.name} ticket`}
                                    >
                                        +
                                    </button>
                                </div>
                            </article>
                        )
                    })}
                </section>

                <section className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6">
                    <div className="flex justify-between text-sm text-[#B9AAB0]">
                        <span>Tickets selected</span>
                        <span>
                            {selectedTickets.reduce(
                                (sum, ticket) => sum + ticket.quantity,
                                0
                            )}
                        </span>
                    </div>

                    <div className="mt-3 flex justify-between text-sm text-[#B9AAB0]">
                        <span>Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                    </div>

                    <div className="mt-3 flex justify-between text-sm text-[#B9AAB0]">
                        <span>Convenience fee (2%)</span>
                        <span>{formatCurrency(convenienceFee)}</span>
                    </div>

                    <div className="my-5 h-px bg-white/10" />

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs text-[#998A90]">
                                Total amount
                            </p>

                            <p className="mt-1 text-2xl font-black text-[#F0B8C1]">
                                {formatCurrency(totalAmount)}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={continueToSummary}
                            disabled={selectedTickets.length === 0}
                            className="rounded-full bg-[#B4233B] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#E05268] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Continue →
                        </button>
                    </div>
                </section>

                <p className="mt-5 text-center text-xs text-[#998A90]">
                    Demonstration booking only. Ticket availability and prices are sample data.
                </p>
            </div>
        </main>
    )
}

export default TicketSelection
