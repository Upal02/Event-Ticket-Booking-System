// Booking journey step 3: contact details and simulated payment.
// Creates a PENDING booking on the server, then pays for it. If payment
// fails, the pending booking is kept in Redux and reused on the next attempt,
// so retrying does not create duplicate bookings.

import type { FormEvent } from 'react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import {
    createPendingBooking,
    payPendingBooking,
} from '../../store/bookingSlice'
import { ROUTES } from '../../routes/routePaths'
import type { AuthUser } from '../../services/authService'
import type { AppDispatch, RootState } from '../../store/store'

// Formats amounts using Indian Rupee currency conventions.
function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

// Retrieves the currently logged-in customer.
function getCustomer(): AuthUser | null {
    try {
        const user = JSON.parse(
            localStorage.getItem('eventspace_user') ?? 'null'
        ) as AuthUser | null

        return user?.role === 'CUSTOMER' ? user : null
    } catch {
        return null
    }
}

function Checkout() {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const { eventId } = useParams<{ eventId: string }>()

    const customer = getCustomer()
    const draft = useSelector((state: RootState) => state.booking.draft)
    const pendingBooking = useSelector(
        (state: RootState) => state.booking.pendingBooking
    )

    const event = useSelector((state: RootState) =>
        state.event.events.find((item) => item.id === eventId)
    )

    // Contact fields start with the logged-in customer's details.
    const [fullName, setFullName] = useState(customer?.fullName ?? '')
    const [email, setEmail] = useState(customer?.email ?? '')
    const [phone, setPhone] = useState(customer?.phone ?? '')
    const [paymentMethod, setPaymentMethod] = useState('UPI')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    // Demo only: lets testers exercise the failed-payment path.
    const [simulateFailure, setSimulateFailure] = useState(false)

    if (!customer || !draft || !event || draft.eventId !== event.id) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">
                        Checkout unavailable
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        Please sign in and select your tickets again.
                    </p>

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

    const handlePayment = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if (!fullName.trim() || !email.trim() || !phone.trim()) {
            setError('Please complete all contact details.')
            return
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email address.')
            return
        }

        if (phone.replace(/\D/g, '').length < 10) {
            setError('Please enter a valid phone number.')
            return
        }

        setIsSubmitting(true)

        try {
            // 1. Create (or reuse after a failed payment) the pending booking.
            //    The backend checks availability and calculates the price.
            const booking =
                pendingBooking && pendingBooking.eventId === event.id
                    ? pendingBooking
                    : await dispatch(
                        createPendingBooking({
                            eventId: event.id,
                            tickets: draft.tickets.map((ticket) => ({
                                ticketCategoryId: ticket.ticketCategoryId,
                                quantity: ticket.quantity,
                            })),
                            contactName: fullName.trim(),
                            contactEmail: email.trim(),
                            contactPhone: phone.trim(),
                        })
                    ).unwrap()

            // 2. Simulated payment: success confirms the booking and
            //    updates ticket inventory on the server.
            const confirmed = await dispatch(
                payPendingBooking({
                    bookingId: booking.id,
                    paymentMethod,
                    simulateFailure,
                })
            ).unwrap()

            navigate(
                `/customer/booking-confirmation/${confirmed.bookingReference}`,
                { state: { booking: confirmed } }
            )
        } catch (failure) {
            setError(
                typeof failure === 'string'
                    ? failure
                    : 'Unable to complete this booking. Please try again.'
            )
            setIsSubmitting(false)
        }
    }

    return (
        <main className="min-h-dvh bg-[#0B0B10] px-5 py-8 text-[#F5F0F1] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">

                <header className="flex items-center justify-between gap-4">
                    <span className="text-xl font-extrabold tracking-[0.12em]">
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </span>

                    <span className="text-xs font-semibold text-[#F0B8C1]">
                        BOOKING · STEP 3 OF 3
                    </span>
                </header>

                <section className="mt-12">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05268]">
                        Almost there
                    </p>

                    <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                        Checkout
                    </h1>

                    <p className="mt-3 text-sm text-[#998A90]">
                        Confirm your contact details and choose a demo payment method.
                    </p>
                </section>

                <form
                    onSubmit={(e) => void handlePayment(e)}
                    className="mt-9 grid gap-7 lg:grid-cols-[1fr_0.7fr]"
                >
                    <section className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8">

                        <h2 className="text-xl font-bold text-white">
                            Contact Information
                        </h2>

                        <div className="mt-6 space-y-5">
                            <label className="block text-sm text-[#D8C8CC]">
                                Full Name

                                <input
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>

                            <label className="block text-sm text-[#D8C8CC]">
                                Email Address

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>

                            <label className="block text-sm text-[#D8C8CC]">
                                Mobile Number

                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>
                        </div>

                        <div className="my-8 h-px bg-white/10" />

                        <h2 className="text-xl font-bold text-white">
                            Payment Method
                        </h2>

                        <p className="mt-2 text-sm text-[#998A90]">
                            Choose a method for this simulated payment.
                        </p>

                        <div className="mt-5 grid gap-3 sm:grid-cols-3">
                            {['UPI', 'CARD', 'NET BANKING'].map((method) => (
                                <button
                                    key={method}
                                    type="button"
                                    onClick={() => setPaymentMethod(method)}
                                    aria-pressed={paymentMethod === method}
                                    className={`rounded-xl border px-4 py-4 text-sm font-semibold transition ${
                                        paymentMethod === method
                                            ? 'border-[#E05268] bg-[#B4233B]/20 text-white'
                                            : 'border-white/10 bg-black/20 text-[#B9AAB0] hover:border-white/25'
                                    }`}
                                >
                                    {method}
                                </button>
                            ))}
                        </div>

                        <p className="mt-5 rounded-xl bg-[#B4233B]/10 p-4 text-xs leading-6 text-[#F0B8C1]">
                            Demo mode: no payment gateway is connected and you are never charged. The booking and a simulated payment record are saved, and tickets are reserved only when the payment succeeds.
                        </p>

                        <label className="mt-4 flex items-center gap-3 text-xs text-[#B9AAB0]">
                            <input
                                type="checkbox"
                                checked={simulateFailure}
                                onChange={(e) => setSimulateFailure(e.target.checked)}
                                className="h-4 w-4 accent-[#B4233B]"
                            />
                            Simulate a failed payment (demo testing)
                        </label>

                        {error && (
                            <p
                                role="alert"
                                className="mt-5 text-sm text-red-300"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-7 w-full rounded-full bg-[#B4233B] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#E05268] disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Processing...'
                                : `${pendingBooking ? 'Retry Payment' : 'Pay & Confirm'} · ${formatCurrency(pendingBooking?.totalAmount ?? draft.totalAmount)}`
                            }
                        </button>
                    </section>

                    <aside className="h-fit rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6">
                        <h2 className="text-lg font-bold text-white">
                            Order Details
                        </h2>

                        <p className="mt-4 text-sm font-semibold text-white">
                            {event.title}
                        </p>

                        <p className="mt-2 text-xs text-[#998A90]">
                            {event.date} · {event.time}
                        </p>

                        <p className="mt-1 text-xs text-[#998A90]">
                            {event.venue}, {event.city}
                        </p>

                        <div className="my-6 h-px bg-white/10" />

                        {draft.tickets.map((ticket) => (
                            <div
                                key={ticket.ticketCategoryId}
                                className="mb-4 flex justify-between gap-3 text-sm"
                            >
                                <span className="text-[#B9AAB0]">
                                    {ticket.ticketName} × {ticket.quantity}
                                </span>

                                <span className="text-white">
                                    {formatCurrency(ticket.totalPrice)}
                                </span>
                            </div>
                        ))}

                        <div className="my-5 h-px bg-white/10" />

                        <div className="flex justify-between text-sm text-[#B9AAB0]">
                            <span>Subtotal</span>
                            <span>{formatCurrency(draft.subtotal)}</span>
                        </div>

                        <div className="mt-3 flex justify-between text-sm text-[#B9AAB0]">
                            <span>Convenience fee</span>
                            <span>{formatCurrency(draft.convenienceFee)}</span>
                        </div>

                        <div className="mt-5 flex justify-between border-t border-white/10 pt-5 text-lg font-bold">
                            <span>Total</span>

                            <span className="text-[#F0B8C1]">
                                {formatCurrency(draft.totalAmount)}
                            </span>
                        </div>
                    </aside>
                </form>
            </div>
        </main>
    )
}

export default Checkout
