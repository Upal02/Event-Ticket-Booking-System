// All platform bookings with search, status/payment filters, summary
// statistics and a detail panel from which an admin can cancel a booking.

import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../../store/store'
import { cancelBooking } from '../../store/bookingSlice'
import type {
    CustomerBooking,
    BookingStatus,
} from '../../types/customer/booking'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
})

type BookingFilter = 'All' | BookingStatus

function formatDate(value: string): string {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function AdminBookings() {
    const dispatch = useDispatch<AppDispatch>()
    const [cancelError, setCancelError] = useState('')
    const [isCancelling, setIsCancelling] = useState(false)

    // Cancels and refunds a booking; tickets return to inventory.
    async function handleCancelBooking(booking: CustomerBooking) {
        if (!window.confirm(`Cancel booking ${booking.bookingReference}? Paid amounts are marked refunded.`)) return

        setIsCancelling(true)
        setCancelError('')

        try {
            const updated = await dispatch(cancelBooking(booking.id)).unwrap()
            setSelectedBooking(updated)
        } catch (error) {
            setCancelError(typeof error === 'string' ? error : 'Unable to cancel booking.')
        } finally {
            setIsCancelling(false)
        }
    }

    const bookings = useSelector(
        (state: RootState) => state.booking.completedBookings,
    )

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] =
        useState<BookingFilter>('All')
    const [paymentFilter, setPaymentFilter] = useState('All')
    const [selectedBooking, setSelectedBooking] =
        useState<CustomerBooking | null>(null)

    const filteredBookings = useMemo(() => {
        const query = search.trim().toLowerCase()

        return bookings.filter((booking) => {
            const matchesSearch =
                !query ||
                booking.bookingReference.toLowerCase().includes(query) ||
                booking.eventName.toLowerCase().includes(query) ||
                booking.userId.toLowerCase().includes(query) ||
                booking.city.toLowerCase().includes(query)

            const matchesStatus =
                statusFilter === 'All' ||
                booking.bookingStatus === statusFilter

            const matchesPayment =
                paymentFilter === 'All' ||
                booking.paymentStatus === paymentFilter

            return matchesSearch && matchesStatus && matchesPayment
        })
    }, [bookings, search, statusFilter, paymentFilter])

    // Revenue counts only bookings whose latest payment is PAID.
    const statistics = useMemo(() => {
        const confirmed = bookings.filter(
            (booking) => booking.bookingStatus === 'CONFIRMED',
        )

        const paid = bookings.filter(
            (booking) => booking.paymentStatus === 'PAID',
        )

        return {
            total: bookings.length,
            confirmed: confirmed.length,
            paid: paid.length,
            revenue: paid.reduce(
                (total, booking) => total + booking.totalAmount,
                0,
            ),
        }
    }, [bookings])

    const inputClass =
        'w-full rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-[#F5F0F1] outline-none transition focus:border-[#E05268]'

    function getBookingStatusStyle(status: BookingStatus): string {
        switch (status) {
            case 'CONFIRMED':
                return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
            case 'COMPLETED':
                return 'border-blue-500/20 bg-blue-500/10 text-blue-400'
            case 'CANCELLED':
                return 'border-red-500/20 bg-red-500/10 text-red-400'
            case 'PENDING':
                return 'border-amber-500/20 bg-amber-500/10 text-amber-400'
        }
    }

    return (
        <div className="space-y-6 pb-10">
            <section>
                <p className="text-sm text-[#8D8188]">
                    Monitor bookings, ticket purchases and payment information
                    across the platform.
                </p>
            </section>

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                    { label: 'Total Bookings', value: statistics.total },
                    { label: 'Confirmed', value: statistics.confirmed },
                    { label: 'Paid Bookings', value: statistics.paid },
                    {
                        label: 'Recorded Revenue',
                        value: currencyFormatter.format(statistics.revenue),
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5"
                    >
                        <p className="text-sm text-[#8D8188]">
                            {item.label}
                        </p>
                        <p className="mt-3 text-xl font-semibold text-[#F5F0F1] sm:text-2xl">
                            {item.value}
                        </p>
                    </div>
                ))}
            </section>

            <section className="space-y-4 rounded-2xl border border-white/[0.07] bg-[#121219] p-4 sm:p-6">
                <div className="flex flex-col gap-3 lg:flex-row">
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search reference, customer, event or city..."
                        className={`${inputClass} flex-1`}
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value as BookingFilter)
                        }
                        className={inputClass}
                    >
                        <option value="All">All booking statuses</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>

                    <select
                        value={paymentFilter}
                        onChange={(event) => setPaymentFilter(event.target.value)}
                        className={inputClass}
                    >
                        <option value="All">All payment statuses</option>
                        <option value="PAID">Paid</option>
                        <option value="PENDING">Pending</option>
                    </select>
                </div>

                <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#F5F0F1]">
                        Booking Records
                    </h2>
                    <span className="text-xs text-[#8D8188]">
                        {filteredBookings.length} results
                    </span>
                </div>

                {filteredBookings.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 py-14 text-center">
                        <p className="text-sm font-medium text-[#D8CDD2]">
                            No bookings found
                        </p>
                        <p className="mt-2 text-xs text-[#8D8188]">
                            Booking records will appear here when available.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.07] text-xs text-[#8D8188]">
                                    <th className="px-3 py-4 font-medium">Booking</th>
                                    <th className="px-3 py-4 font-medium">Customer ID</th>
                                    <th className="px-3 py-4 font-medium">Event</th>
                                    <th className="px-3 py-4 font-medium">Booking Date</th>
                                    <th className="px-3 py-4 font-medium">Tickets</th>
                                    <th className="px-3 py-4 font-medium">Amount</th>
                                    <th className="px-3 py-4 font-medium">Payment</th>
                                    <th className="px-3 py-4 font-medium">Status</th>
                                    <th className="px-3 py-4 text-right font-medium">Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBookings.map((booking) => (
                                    <tr
                                        key={booking.id}
                                        className="border-b border-white/[0.05] last:border-0"
                                    >
                                        <td className="px-3 py-4">
                                            <p className="text-sm font-medium text-[#F5F0F1]">
                                                {booking.bookingReference}
                                            </p>
                                            <p className="mt-1 text-xs text-[#8D8188]">
                                                {booking.id}
                                            </p>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {booking.userId}
                                        </td>

                                        <td className="px-3 py-4">
                                            <p className="max-w-[180px] truncate text-sm text-[#F5F0F1]">
                                                {booking.eventName}
                                            </p>
                                            <p className="mt-1 text-xs text-[#8D8188]">
                                                {booking.city}
                                            </p>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {formatDate(booking.bookingDate)}
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {booking.ticketCount}
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#F5F0F1]">
                                            {currencyFormatter.format(booking.totalAmount)}
                                        </td>

                                        <td className="px-3 py-4 text-xs text-[#C9BEC4]">
                                            {booking.paymentStatus ?? 'Unknown'}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className={`rounded-full border px-2.5 py-1 text-xs ${getBookingStatusStyle(booking.bookingStatus)}`}>
                                                {booking.bookingStatus}
                                            </span>
                                        </td>

                                        <td className="px-3 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedBooking(booking)}
                                                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#D8CDD2] transition hover:bg-white/[0.05]"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {selectedBooking && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
                    <section className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#15151D] p-5 shadow-2xl sm:p-7">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-semibold text-[#F5F0F1]">
                                    Booking Details
                                </h2>
                                <p className="mt-1 text-xs text-[#8D8188]">
                                    {selectedBooking.bookingReference}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedBooking(null)}
                                aria-label="Close booking details"
                                className="rounded-lg px-3 py-2 text-xl text-[#8D8188] hover:bg-white/5 hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {[
                                ['Customer ID', selectedBooking.userId],
                                ['Booking ID', selectedBooking.id],
                                ['Event', selectedBooking.eventName],
                                ['Category', selectedBooking.category],
                                ['Customer', selectedBooking.customerName ?? selectedBooking.userId],
                                ['Venue', selectedBooking.venue],
                                ['City', selectedBooking.city],
                                ['Event Date', formatDate(selectedBooking.eventDate)],
                                ['Booking Date', formatDate(selectedBooking.bookingDate)],
                                ['Ticket Count', String(selectedBooking.ticketCount)],
                                ['Total Amount', currencyFormatter.format(selectedBooking.totalAmount)],
                                ['Payment Method', selectedBooking.paymentMethod ?? 'Not provided'],
                                ['Payment Status', selectedBooking.paymentStatus ?? 'Unknown'],
                                ['Booking Status', selectedBooking.bookingStatus],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="rounded-xl border border-white/[0.06] bg-[#0D0D13] p-4"
                                >
                                    <p className="text-xs text-[#8D8188]">{label}</p>
                                    <p className="mt-2 break-words text-sm text-[#F5F0F1]">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {selectedBooking.ticketItems &&
                            selectedBooking.ticketItems.length > 0 && (
                                <div className="mt-6">
                                    <h3 className="mb-3 text-sm font-semibold text-[#F5F0F1]">
                                        Ticket Breakdown
                                    </h3>

                                    <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
                                        <table className="w-full text-left">
                                            <thead className="bg-white/[0.03] text-xs text-[#8D8188]">
                                                <tr>
                                                    <th className="px-3 py-3">Ticket</th>
                                                    <th className="px-3 py-3">Quantity</th>
                                                    <th className="px-3 py-3">Unit Price</th>
                                                    <th className="px-3 py-3">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedBooking.ticketItems.map((ticket) => (
                                                    <tr
                                                        key={ticket.ticketCategoryId}
                                                        className="border-t border-white/[0.05] text-sm text-[#C9BEC4]"
                                                    >
                                                        <td className="px-3 py-3">{ticket.ticketName}</td>
                                                        <td className="px-3 py-3">{ticket.quantity}</td>
                                                        <td className="px-3 py-3">
                                                            {currencyFormatter.format(ticket.unitPrice)}
                                                        </td>
                                                        <td className="px-3 py-3">
                                                            {currencyFormatter.format(ticket.totalPrice)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                        {cancelError && (
                            <p role="alert" className="mt-4 text-xs text-red-300">
                                {cancelError}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                            {selectedBooking.bookingStatus !== 'CANCELLED' && (
                                <button
                                    type="button"
                                    onClick={() => void handleCancelBooking(selectedBooking)}
                                    disabled={isCancelling}
                                    className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                                >
                                    {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setSelectedBooking(null)}
                                className="rounded-xl bg-[#E05268] px-5 py-3 text-sm font-semibold text-white hover:bg-[#F06479]"
                            >
                                Close
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}

export default AdminBookings
