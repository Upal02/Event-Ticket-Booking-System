// Event details page: poster, description, venue, terms and ticket prices,
// plus the wishlist toggle. Entry point to the booking journey.

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'

import type { AppDispatch, RootState } from '../../store/store'
import {
    selectEvent,
    fetchEventDetails,
} from '../../store/eventSlice'
import {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
} from '../../services/customerService'
import { ROUTES } from '../../routes/routePaths'

function formatEventDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

function EventDetails() {
    const { eventId } = useParams<{ eventId: string }>()
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()

    // Only published events can be viewed or booked.
    const event = useSelector((state: RootState) =>
        state.event.events.find(
            (item) => item.id === eventId && item.status === 'Published'
        )
    )
    const details = useSelector((state: RootState) =>
        eventId ? state.event.detailsById[eventId] : undefined
    )
    const { loading, error } = useSelector((state: RootState) => state.event)

    const [isWishlisted, setIsWishlisted] = useState(false)
    const [isSavingWishlist, setIsSavingWishlist] = useState(false)

    // Load the event, its ticket categories and live availability.
    useEffect(() => {
        if (eventId) {
            void dispatch(fetchEventDetails(eventId))
        }
    }, [dispatch, eventId])

    // Keep the selected event synchronized with Redux for the booking flow.
    useEffect(() => {
        if (event) {
            dispatch(selectEvent(event))
        }
    }, [dispatch, event])

    // Wishlist state comes from the backend.
    useEffect(() => {
        if (!eventId) return
        let active = true

        getWishlist()
            .then((items) => {
                if (active) setIsWishlisted(items.some((item) => item.id === eventId))
            })
            .catch(() => undefined)

        return () => {
            active = false
        }
    }, [eventId])

    if (!event || !details) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">
                        {loading && !error ? 'Loading event...' : 'Event not found'}
                    </h1>
                    <p className="mt-3 text-sm text-[#998A90]">
                        {loading && !error
                            ? 'Fetching the latest event details.'
                            : error ?? 'This event may no longer be available.'}
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.customer.dashboard)}
                        className="mt-6 rounded-full bg-[#B4233B] px-6 py-3 text-sm font-semibold transition hover:bg-[#E05268]"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </main>
        )
    }

    const handleTicketSelection = () => {
        dispatch(selectEvent(event))
        navigate(`${ROUTES.customer.events}/${event.id}/tickets`)
    }

    const handleWishlist = async () => {
        if (isSavingWishlist) return
        setIsSavingWishlist(true)

        try {
            const items = isWishlisted
                ? await removeFromWishlist(event.id)
                : await addToWishlist(event.id)

            setIsWishlisted(items.some((item) => item.id === event.id))
        } catch {
            // Leave the current state unchanged if the request fails.
        } finally {
            setIsSavingWishlist(false)
        }
    }

    return (
        <main className="min-h-dvh overflow-hidden bg-[#0B0B10] text-[#F5F0F1]">
            <header className="border-b border-white/[0.08] bg-[#100D12] px-5 py-5 sm:px-8 lg:px-12">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={() => navigate(ROUTES.customer.dashboard)}
                        className="text-xl font-extrabold tracking-[0.12em]"
                    >
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-[#D8C8CC] transition hover:border-[#E05268]/50 hover:text-white"
                    >
                        ← Back
                    </button>
                </div>
            </header>

            <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
                <section className="grid gap-10 md:grid-cols-[0.75fr_1.25fr] lg:gap-16">
                    <div className="mx-auto w-full max-w-sm">
                        <div className="overflow-hidden rounded-3xl shadow-2xl shadow-black/40">
                            <img
                                src={event.image}
                                alt={event.title}
                                className="aspect-[2/3] w-full object-cover"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col justify-center">
                        <span className="w-fit rounded-full border border-[#E05268]/30 bg-[#B4233B]/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#F0B8C1]">
                            {event.category}
                        </span>

                        <h1 className="mt-6 text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
                            {event.title}
                        </h1>

                        <p className="mt-6 max-w-2xl text-base leading-8 text-[#B9AAB0]">
                            {details.description}
                        </p>

                        <div className="mt-8 grid gap-5 sm:grid-cols-2">
                            <div className="rounded-2xl bg-white/[0.04] p-5">
                                <p className="text-xs uppercase tracking-wider text-[#998A90]">
                                    Date
                                </p>
                                <p className="mt-2 font-semibold text-white">
                                    {formatEventDate(event.date)}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-white/[0.04] p-5">
                                <p className="text-xs uppercase tracking-wider text-[#998A90]">
                                    Time
                                </p>
                                <p className="mt-2 font-semibold text-white">
                                    {event.time}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-white/[0.04] p-5 sm:col-span-2">
                                <p className="text-xs uppercase tracking-wider text-[#998A90]">
                                    Venue
                                </p>
                                <p className="mt-2 font-semibold text-white">
                                    {event.venue}
                                </p>
                                <p className="mt-2 text-sm leading-6 text-[#B9AAB0]">
                                    {details.address}
                                </p>
                                <p className="mt-2 text-sm font-medium text-[#E05268]">
                                    {event.city}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <div>
                                <p className="text-xs text-[#998A90]">
                                    Tickets starting from
                                </p>
                                <p className="mt-1 text-3xl font-black text-[#F0B8C1]">
                                    {formatCurrency(event.price)}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleTicketSelection}
                                className="rounded-full bg-[#B4233B] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#B4233B]/20 transition hover:bg-[#E05268]"
                            >
                                Select Tickets →
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleWishlist()}
                                disabled={isSavingWishlist}
                                aria-pressed={isWishlisted}
                                className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-4 text-sm font-semibold text-[#F0B8C1] transition hover:border-[#E05268] hover:bg-white/10"
                            >
                                {isWishlisted ? '♥ Saved to Wishlist' : '♡ Add to Wishlist'}
                            </button>
                        </div>
                    </div>
                </section>

                <section className="mt-20">
                    <div className="mb-8">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05268]">
                            Ticket Information
                        </p>
                        <h2 className="mt-3 text-3xl font-bold text-white">
                            Available Ticket Categories
                        </h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Choose from the available ticket categories.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {details.ticketCategories.map((ticket) => (
                            <article
                                key={ticket.id}
                                className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 transition hover:border-[#B4233B]/50"
                            >
                                <h3 className="text-xl font-bold text-white">
                                    {ticket.name}
                                </h3>

                                <p className="mt-2 text-sm text-[#998A90]">
                                    {ticket.description}
                                </p>

                                <p className="mt-6 text-2xl font-extrabold text-[#F0B8C1]">
                                    {formatCurrency(ticket.price)}
                                </p>

                                <p className="mt-2 text-xs text-[#998A90]">
                                    Demo availability: {ticket.availableQuantity} tickets
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="mt-16 rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8">
                    <h2 className="text-xl font-bold text-white">
                        Terms and Conditions
                    </h2>

                    <ul className="mt-5 space-y-3">
                        {details.termsAndConditions.map((term, index) => (
                            <li
                                key={index}
                                className="flex gap-3 text-sm leading-6 text-[#B9AAB0]"
                            >
                                <span className="text-[#E05268]">•</span>
                                {term}
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <footer className="border-t border-white/[0.08] bg-[#100D12] px-5 py-8 text-center text-xs text-[#998A90]">
                © {new Date().getFullYear()} EVENTSPACE. Discover. Book. Experience.
            </footer>
        </main>
    )
}

export default EventDetails
