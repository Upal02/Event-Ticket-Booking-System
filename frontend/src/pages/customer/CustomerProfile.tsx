// Customer account area with tabs: overview, upcoming bookings, booking
// history, wishlist, profile settings and support. Bookings come from Redux
// (fetchMyBookings); the wishlist is fetched directly from the API.

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { AuthUser } from '../../services/authService'
import type { AppDispatch, RootState } from '../../store/store'
import { logoutUser, updateAuthUser } from '../../store/authSlice'
import { fetchMyBookings } from '../../store/bookingSlice'
import type { Event } from '../../types/customer/event'
import type { CustomerBooking } from '../../types/customer/booking'
import {
    getWishlist,
    removeFromWishlist,
    updateCustomerProfile,
} from '../../services/customerService'
import { ROUTES } from '../../routes/routePaths'

type ProfileTab =
    | 'overview'
    | 'upcoming'
    | 'history'
    | 'wishlist'
    | 'settings'
    | 'support'

function getStoredCustomer(): AuthUser | null {
    try {
        const storedUser = localStorage.getItem('eventspace_user')
        if (!storedUser) return null

        const user = JSON.parse(storedUser) as AuthUser
        return user.role === 'CUSTOMER' ? user : null
    } catch {
        return null
    }
}

function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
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

function BookingCard({ booking }: { booking: CustomerBooking }) {
    const isCancelled = booking.bookingStatus === 'CANCELLED'

    return (
        <article className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#E05268]">
                        {booking.category}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-white">
                        {booking.eventName}
                    </h3>
                    <p className="mt-2 text-sm text-[#998A90]">
                        {booking.venue}, {booking.city}
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        isCancelled
                            ? 'bg-red-500/10 text-red-300'
                            : booking.bookingStatus === 'COMPLETED'
                              ? 'bg-white/10 text-[#D8C8CC]'
                              : 'bg-emerald-500/10 text-emerald-300'
                    }`}
                >
                    {booking.bookingStatus}
                </span>
            </div>

            <div className="my-5 h-px bg-white/[0.08]" />

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                    <p className="text-xs text-[#998A90]">Event date</p>
                    <p className="mt-1 text-sm font-medium text-white">
                        {formatDate(booking.eventDate)}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-[#998A90]">Tickets</p>
                    <p className="mt-1 text-sm font-medium text-white">
                        {booking.ticketCount}
                    </p>
                </div>
                <div>
                    <p className="text-xs text-[#998A90]">Total amount</p>
                    <p className="mt-1 text-sm font-semibold text-[#F0B8C1]">
                        {formatCurrency(booking.totalAmount)}
                    </p>
                </div>
            </div>

            <p className="mt-5 break-all text-xs text-[#998A90]">
                Booking reference: {booking.bookingReference}
            </p>

            {booking.ticketItems && booking.ticketItems.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/[0.08] pt-4">
                    {booking.ticketItems.map((ticket) => (
                        <div
                            key={ticket.ticketCategoryId}
                            className="flex justify-between gap-3 text-xs text-[#B9AAB0]"
                        >
                            <span>
                                {ticket.ticketName} × {ticket.quantity}
                            </span>
                            <span>{formatCurrency(ticket.totalPrice)}</span>
                        </div>
                    ))}
                </div>
            )}
        </article>
    )
}

function CustomerProfile() {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const authUser = useSelector((state: RootState) => state.auth.user)
    // Prefer the Redux user; fall back to localStorage on first render.
    const customer =
        authUser?.role === 'CUSTOMER' ? authUser : getStoredCustomer()

    // Bookings come from the backend (Redux), newest first.
    const bookings = useSelector(
        (state: RootState) => state.booking.completedBookings
    )
    const bookingsLoading = useSelector(
        (state: RootState) => state.booking.loading
    )

    const [wishlistEvents, setWishlistEvents] = useState<Event[]>([])

    useEffect(() => {
        if (!customer?.id) return
        let active = true

        void dispatch(fetchMyBookings())
        getWishlist()
            .then((items) => {
                if (active) setWishlistEvents(items)
            })
            .catch(() => undefined)

        return () => {
            active = false
        }
    }, [dispatch, customer?.id])

    const [activeTab, setActiveTab] = useState<ProfileTab>('overview')
    const [isSavingSettings, setIsSavingSettings] = useState(false)
    const [fullName, setFullName] = useState(customer?.fullName ?? '')
    const [email, setEmail] = useState(customer?.email ?? '')
    const [phone, setPhone] = useState(customer?.phone ?? '')
    const [settingsMessage, setSettingsMessage] = useState('')

    if (!customer) {
        return (
            <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-5 text-white">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">Please sign in</h1>
                    <p className="mt-3 text-sm text-[#998A90]">
                        Sign in to access your customer profile.
                    </p>
                    <button
                        type="button"
                        onClick={() =>
                            navigate(ROUTES.customer.login, { replace: true })
                        }
                        className="mt-6 rounded-full bg-[#B4233B] px-6 py-3 text-sm font-semibold hover:bg-[#E05268]"
                    >
                        Go to Login
                    </button>
                </div>
            </main>
        )
    }

    const today = new Date().toISOString().split('T')[0]

    // Upcoming = paid bookings for today or later. Unpaid (PENDING) bookings
    // for future events appear in neither list.
    const upcomingBookings = bookings.filter(
        (booking) =>
            booking.eventDate >= today &&
            booking.bookingStatus === 'CONFIRMED'
    )

    const pastBookings = bookings.filter(
        (booking) =>
            booking.eventDate < today ||
            booking.bookingStatus === 'COMPLETED' ||
            booking.bookingStatus === 'CANCELLED'
    )


    const initials = customer.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')

    const tabs: { id: ProfileTab; label: string }[] = [
        { id: 'overview', label: 'Overview' },
        { id: 'upcoming', label: 'My Bookings' },
        { id: 'history', label: 'Booking History' },
        { id: 'wishlist', label: 'Wishlist' },
        { id: 'settings', label: 'Settings' },
        { id: 'support', label: 'Support' },
    ]

    const handleSaveSettings = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSettingsMessage('')
        setIsSavingSettings(true)

        try {
            const updated = await updateCustomerProfile({
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
            })

            // Keep Redux and localStorage in step with the saved profile.
            dispatch(updateAuthUser(updated))
            setSettingsMessage('Your profile information has been updated.')
        } catch (error) {
            setSettingsMessage(
                error instanceof Error
                    ? error.message
                    : 'Unable to update your profile.'
            )
        } finally {
            setIsSavingSettings(false)
        }
    }

    const handleRemoveWishlist = async (eventId: string) => {
        try {
            setWishlistEvents(await removeFromWishlist(eventId))
        } catch {
            // Keep the list unchanged if the request fails.
        }
    }

    const handleLogout = () => {
        // Clears the stored JWT/user and the Redux session.
        void dispatch(logoutUser())

        navigate(ROUTES.customer.login, { replace: true })
    }

    return (
        <main className="relative min-h-dvh overflow-hidden bg-[#0B0B10] px-5 py-8 text-[#F5F0F1] sm:px-8 lg:px-12">
            <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-[#B4233B]/10 blur-[130px]" />

            <div className="relative mx-auto max-w-6xl">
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
                        onClick={() => navigate(ROUTES.customer.dashboard)}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[#D8C8CC] transition hover:border-[#E05268]/50 hover:text-white"
                    >
                        ← Explore Events
                    </button>
                </header>

                <section className="mt-12">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E05268]">
                        Customer Account
                    </p>
                    <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                        My Profile
                    </h1>
                    <p className="mt-2 text-sm text-[#998A90]">
                        Manage your account, bookings, saved events and support.
                    </p>
                </section>

                <section className="mt-8 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B4233B] to-[#E05268] text-2xl font-bold text-white shadow-xl shadow-[#B4233B]/20">
                            {initials || 'U'}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">
                                {customer.fullName}
                            </h2>
                            <p className="mt-1 text-sm text-[#998A90]">
                                Customer Account
                            </p>
                            <p className="mt-2 break-all text-sm text-[#B9AAB0]">
                                {customer.email}
                            </p>
                        </div>
                    </div>
                </section>

                <nav className="mt-8 flex gap-2 overflow-x-auto border-b border-white/10 pb-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            aria-pressed={activeTab === tab.id}
                            className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                                activeTab === tab.id
                                    ? 'bg-[#B4233B] text-white'
                                    : 'bg-white/[0.04] text-[#B9AAB0] hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>

                {activeTab === 'overview' && (
                    <section className="mt-8 space-y-7">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {[
                                { label: 'Upcoming Bookings', value: bookingsLoading ? '…' : upcomingBookings.length },
                                { label: 'Booking History', value: pastBookings.length },
                                { label: 'Saved Events', value: wishlistEvents.length },
                                { label: 'Account Type', value: 'Customer' },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5"
                                >
                                    <p className="text-xs text-[#998A90]">
                                        {item.label}
                                    </p>
                                    <p className="mt-3 text-2xl font-black text-white">
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6">
                            <h2 className="text-xl font-bold text-white">
                                Account Information
                            </h2>
                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-[#998A90]">Email Address</p>
                                    <p className="mt-2 break-all text-sm text-white">
                                        {customer.email}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-[#998A90]">Mobile Number</p>
                                    <p className="mt-2 text-sm text-white">
                                        {customer.phone}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab('settings')}
                                className="mt-6 text-sm font-semibold text-[#F0B8C1] hover:text-white"
                            >
                                Edit Account Information →
                            </button>
                        </div>

                        <div>
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <h2 className="text-xl font-bold text-white">
                                    Upcoming Bookings
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('upcoming')}
                                    className="text-sm text-[#F0B8C1] hover:text-white"
                                >
                                    View All →
                                </button>
                            </div>

                            {upcomingBookings.length > 0 ? (
                                <div className="space-y-4">
                                    {upcomingBookings.slice(0, 2).map((booking) => (
                                        <BookingCard key={booking.id} booking={booking} />
                                    ))}
                                </div>
                            ) : (
                                <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 text-sm text-[#998A90]">
                                    You don't have any upcoming bookings yet.
                                </p>
                            )}
                        </div>
                    </section>
                )}

                {activeTab === 'upcoming' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold text-white">My Bookings</h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Your confirmed upcoming experiences.
                        </p>
                        <div className="mt-6 space-y-4">
                            {upcomingBookings.length > 0 ? (
                                upcomingBookings.map((booking) => (
                                    <BookingCard key={booking.id} booking={booking} />
                                ))
                            ) : (
                                <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 text-sm text-[#998A90]">
                                    You don't have any upcoming bookings yet.
                                </p>
                            )}
                        </div>
                    </section>
                )}

                {activeTab === 'history' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold text-white">
                            Booking History
                        </h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Completed and cancelled bookings.
                        </p>
                        <div className="mt-6 space-y-4">
                            {pastBookings.length > 0 ? (
                                pastBookings.map((booking) => (
                                    <BookingCard key={booking.id} booking={booking} />
                                ))
                            ) : (
                                <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 text-sm text-[#998A90]">
                                    Your booking history will appear here.
                                </p>
                            )}
                        </div>
                    </section>
                )}

                {activeTab === 'wishlist' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold text-white">My Wishlist</h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Events you have saved for later.
                        </p>

                        {wishlistEvents.length > 0 ? (
                            <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                                {wishlistEvents.map((event) => (
                                    <article
                                        key={event.id}
                                        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035]"
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `${ROUTES.customer.events}/${event.id}`
                                                )
                                            }
                                            className="block w-full text-left"
                                        >
                                            <img
                                                src={event.image}
                                                alt={event.title}
                                                className="aspect-[2/3] w-full object-cover"
                                            />
                                        </button>

                                        <div className="p-4">
                                            <p className="text-xs text-[#E05268]">
                                                {event.category}
                                            </p>
                                            <h3 className="mt-2 line-clamp-2 text-sm font-bold text-white">
                                                {event.title}
                                            </h3>
                                            <p className="mt-2 text-xs text-[#998A90]">
                                                From {formatCurrency(event.price)}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => void handleRemoveWishlist(event.id)}
                                                className="mt-4 text-xs font-semibold text-red-300 hover:text-red-200"
                                            >
                                                Remove from Wishlist
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 text-sm text-[#998A90]">
                                Your wishlist is empty. Save events from their details pages to see them here.
                            </p>
                        )}
                    </section>
                )}

                {activeTab === 'settings' && (
                    <section className="mt-8 max-w-2xl">
                        <h2 className="text-2xl font-bold text-white">
                            Account Settings
                        </h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Update your demo account information.
                        </p>

                        <form
                            onSubmit={(event) => void handleSaveSettings(event)}
                            className="mt-6 space-y-5 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6"
                        >
                            <label className="block text-sm text-[#D8C8CC]">
                                Full Name
                                <input
                                    value={fullName}
                                    onChange={(event) => setFullName(event.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>

                            <label className="block text-sm text-[#D8C8CC]">
                                Email Address
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>

                            <label className="block text-sm text-[#D8C8CC]">
                                Mobile Number
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(event) => setPhone(event.target.value)}
                                    required
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#E05268]"
                                />
                            </label>

                            {settingsMessage && (
                                <p role="status" className="text-sm text-emerald-300">
                                    {settingsMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isSavingSettings}
                                className="rounded-full bg-[#B4233B] px-7 py-3 text-sm font-bold text-white hover:bg-[#E05268] disabled:opacity-50"
                            >
                                {isSavingSettings ? 'Saving...' : 'Save Changes'}
                            </button>

                            <p className="text-xs leading-5 text-[#998A90]">
                                Changes are saved to your EVENTSPACE account.
                            </p>
                        </form>
                    </section>
                )}

                {activeTab === 'support' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold text-white">
                            Customer Support
                        </h2>
                        <p className="mt-2 text-sm text-[#998A90]">
                            Need help with an event, booking or your account?
                        </p>

                        <div className="mt-6 max-w-2xl rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 sm:p-8">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B4233B]/20 text-2xl text-[#F0B8C1]">
                                ?
                            </div>
                            <h3 className="mt-5 text-xl font-bold text-white">
                                We're here to help.
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-[#B9AAB0]">
                                Contact the EVENTSPACE support team for questions about
                                bookings, ticket selection, payments or your account.
                            </p>
                            <p className="mt-6 text-xs uppercase tracking-wider text-[#998A90]">
                                Support Email
                            </p>
                            <p className="mt-2 break-all text-lg font-semibold text-[#F0B8C1]">
                                support@eventspace.com
                            </p>
                            <a
                                href="mailto:support@eventspace.com?subject=EVENTSPACE%20Customer%20Support"
                                className="mt-6 inline-block rounded-full bg-[#B4233B] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#E05268]"
                            >
                                Email Customer Support →
                            </a>
                            <p className="mt-5 text-xs leading-5 text-[#998A90]">
                                This is a placeholder support address for frontend
                                demonstration. Configure a real mailbox before launch.
                            </p>
                        </div>
                    </section>
                )}

                <footer className="mt-12 border-t border-white/[0.08] py-8">
                    <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
                        <p className="text-center text-xs text-[#998A90]">
                            © {new Date().getFullYear()} EVENTSPACE. Discover. Book. Experience.
                        </p>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-full border border-red-400/20 bg-red-500/10 px-6 py-3 text-sm font-semibold text-red-300 transition hover:border-red-400/40 hover:bg-red-500/20 hover:text-white"
                        >
                            Logout
                        </button>
                    </div>
                </footer>
            </div>
        </main>
    )
}

export default CustomerProfile