// Booking journey step 2: read-only review of the booking draft before
// checkout. Nothing is sent to the server on this page.

import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { ROUTES } from '../../routes/routePaths'
import type { RootState } from '../../store/store'

// Formats amounts using Indian Rupee currency conventions.
function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

function BookingSummary() {
    const navigate = useNavigate()
    const { eventId } = useParams<{ eventId: string }>()

    // Read the current booking draft directly from the Redux store.
    const draft = useSelector((state: RootState) => state.booking.draft)

    // Event loaded into Redux by the event details / ticket pages.
    const event = useSelector((state: RootState) =>
        state.event.events.find((item) => item.id === eventId)
    )

    // Ensure that the draft belongs to the event being displayed.
    // This prevents showing ticket details from a different event.
    if (!draft || !event || draft.eventId !== event.id) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">
                        Booking details unavailable
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        Please select your tickets again.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate(
                            `${ROUTES.customer.events}/${eventId}/tickets`
                        )}
                        className="mt-6 rounded-full bg-[#B4233B] px-6 py-3 text-sm font-semibold"
                    >
                        Select Tickets
                    </button>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-dvh bg-[#0B0B10] px-5 py-8 text-[#F5F0F1] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-4xl">

                {/* Booking header and progress indicator */}
                <header className="flex items-center justify-between gap-4">
                    <span className="text-xl font-extrabold tracking-[0.12em]">
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </span>

                    <span className="text-xs font-semibold text-[#F0B8C1]">
                        BOOKING · STEP 2 OF 3
                    </span>
                </header>

                {/* Page introduction */}
                <section className="mt-12">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05268]">
                        Review your order
                    </p>

                    <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                        Booking Summary
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        Check your event and ticket details before checkout.
                    </p>
                </section>

                {/* Event and booking details */}
                <section className="mt-9 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8">

                    {/* Event information */}
                    <div className="flex flex-col gap-5 sm:flex-row">
                        <img
                            src={event.image}
                            alt={event.title}
                            className="aspect-[2/3] w-28 rounded-xl object-cover"
                        />

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#E05268]">
                                {event.category}
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-white">
                                {event.title}
                            </h2>

                            <p className="mt-3 text-sm text-[#B9AAB0]">
                                {event.date} · {event.time}
                            </p>

                            <p className="mt-2 text-sm text-[#B9AAB0]">
                                {event.venue}, {event.city}
                            </p>
                        </div>
                    </div>

                    <div className="my-7 h-px bg-white/10" />

                    {/* Selected ticket categories */}
                    <h3 className="text-lg font-bold text-white">
                        Selected Tickets
                    </h3>

                    <div className="mt-5 space-y-4">
                        {draft.tickets.map((ticket) => (
                            <div
                                key={ticket.ticketCategoryId}
                                className="flex flex-wrap justify-between gap-3 text-sm"
                            >
                                <div>
                                    <p className="font-semibold text-white">
                                        {ticket.ticketName}
                                    </p>

                                    <p className="mt-1 text-[#998A90]">
                                        {ticket.quantity} × {formatCurrency(ticket.unitPrice)}
                                    </p>
                                </div>

                                <p className="font-semibold text-[#F0B8C1]">
                                    {formatCurrency(ticket.totalPrice)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="my-7 h-px bg-white/10" />

                    {/* Booking price breakdown */}
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between text-[#B9AAB0]">
                            <span>Subtotal</span>
                            <span>{formatCurrency(draft.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-[#B9AAB0]">
                            <span>Convenience fee</span>
                            <span>{formatCurrency(draft.convenienceFee)}</span>
                        </div>

                        <div className="flex justify-between border-t border-white/10 pt-5 text-lg font-bold text-white">
                            <span>Total payable</span>

                            <span className="text-[#F0B8C1]">
                                {formatCurrency(draft.totalAmount)}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Navigation actions */}
                <div className="mt-8 flex flex-wrap justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(
                            `${ROUTES.customer.events}/${event.id}/tickets`
                        )}
                        className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-[#D8C8CC] hover:text-white"
                    >
                        ← Edit Tickets
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate(
                            `${ROUTES.customer.events}/${event.id}/checkout`
                        )}
                        className="rounded-full bg-[#B4233B] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#E05268]"
                    >
                        Proceed to Checkout →
                    </button>
                </div>

                <p className="mt-6 text-center text-xs text-[#998A90]">
                    This is a demonstration checkout. No real payment will be collected.
                </p>
            </div>
        </main>
    )
}

export default BookingSummary
