// Booking journey step 4: confirmation screen for a paid booking, addressed
// by booking reference in the URL so it can be reopened later.

import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ROUTES } from '../../routes/routePaths'
import type { CustomerBooking } from '../../types/customer/booking'
import { getMyBooking } from '../../services/customerService'

// Formats amounts using Indian Rupee currency conventions.
function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

function BookingConfirmation() {
    const navigate = useNavigate()
    const location = useLocation()

    const { bookingReference } = useParams<{
        bookingReference: string
    }>()

    // Prefer the booking passed through navigation state.
    const navigationBooking = (
        location.state as { booking?: CustomerBooking } | null
    )?.booking

    // On refresh or direct access, load the booking from the backend.
    const [fetchedBooking, setFetchedBooking] = useState<CustomerBooking | null>(null)
    const [isLoading, setIsLoading] = useState(!navigationBooking)

    useEffect(() => {
        if (navigationBooking || !bookingReference) return
        let active = true

        getMyBooking(bookingReference)
            .then((result) => {
                if (active) setFetchedBooking(result)
            })
            .catch(() => undefined)
            .finally(() => {
                if (active) setIsLoading(false)
            })

        return () => {
            active = false
        }
    }, [navigationBooking, bookingReference])

    const booking = navigationBooking ?? fetchedBooking

    // Make sure the displayed booking matches the requested URL reference.
    if (!booking || booking.bookingReference !== bookingReference) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">
                        {isLoading ? 'Loading booking...' : 'Booking not found'}
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        We could not find this booking confirmation.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.customer.profile)}
                        className="mt-6 rounded-full bg-[#B4233B] px-6 py-3 text-sm font-semibold"
                    >
                        Go to My Profile
                    </button>
                </div>
            </main>
        )
    }

    return (
        <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 py-12 text-[#F5F0F1]">
            <div className="w-full max-w-2xl">
                <div className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-7 text-center sm:p-10">

                    {/* Visual confirmation indicator */}
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-4xl text-emerald-300">
                        ✓
                    </div>

                    <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                        Booking Confirmed
                    </p>

                    <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">
                        You're all set!
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-[#998A90]">
                        Your demo booking has been created successfully.
                    </p>

                    {/* Booking details */}
                    <div className="mt-8 rounded-2xl bg-black/20 p-5 text-left">

                        {/* Booking reference */}
                        <p className="text-xs uppercase tracking-wider text-[#998A90]">
                            Booking Reference
                        </p>

                        <p className="mt-2 break-all text-2xl font-black tracking-wider text-[#F0B8C1]">
                            {booking.bookingReference}
                        </p>

                        <div className="my-5 h-px bg-white/10" />

                        {/* Event information */}
                        <h2 className="text-xl font-bold text-white">
                            {booking.eventName}
                        </h2>

                        <p className="mt-2 text-sm text-[#B9AAB0]">
                            {booking.eventDate} · {booking.venue}, {booking.city}
                        </p>

                        <div className="my-5 h-px bg-white/10" />

                        {/* Ticket breakdown */}
                        <div className="space-y-3">
                            {(booking.ticketItems ?? []).map((ticket) => (
                                <div
                                    key={ticket.ticketCategoryId}
                                    className="flex justify-between gap-3 text-sm"
                                >
                                    <span className="text-[#B9AAB0]">
                                        {ticket.ticketName} × {ticket.quantity}
                                    </span>

                                    <span className="text-white">
                                        {formatCurrency(ticket.totalPrice)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Total booking amount */}
                        <div className="mt-5 flex justify-between border-t border-white/10 pt-5 text-lg font-bold">
                            <span>Total paid</span>

                            <span className="text-[#F0B8C1]">
                                {formatCurrency(booking.totalAmount)}
                            </span>
                        </div>

                        <p className="mt-4 text-xs text-[#998A90]">
                            Payment method: {booking.paymentMethod ?? 'Demo'}
                        </p>
                    </div>

                    {/* Explicitly distinguish demo confirmation from real payment. */}
                    <p className="mt-6 text-xs leading-5 text-[#998A90]">
                        This is a fictional confirmation for frontend testing.
                        No real payment was processed and no valid admission ticket was issued.
                    </p>

                    {/* Navigation actions */}
                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.customer.profile)}
                            className="rounded-full bg-[#B4233B] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#E05268]"
                        >
                            View My Bookings
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.customer.dashboard)}
                            className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-[#D8C8CC] hover:text-white"
                        >
                            Explore More Events
                        </button>
                    </div>
                </div>

                <p className="mt-6 text-center text-xs text-[#998A90]">
                    EVENTSPACE · Discover. Book. Experience.
                </p>
            </div>
        </main>
    )
}

export default BookingConfirmation
