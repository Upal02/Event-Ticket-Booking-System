// Customer accounts: list, search/filter, per-customer booking history and
// activate/suspend. Customers are fetched directly from the API here, while
// bookings come from the Redux data loaded by AdminLayout.

import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'

import type { RootState } from '../../store/store'
import type { AuthUser } from '../../services/authService'
import type { CustomerBooking } from '../../types/customer/booking'
import {
    getAdminCustomers,
    setCustomerStatus,
    type AdminCustomerRecord,
} from '../../services/adminService'

type AdminCustomer = Pick<
    AuthUser,
    'id' | 'fullName' | 'email' | 'phone' | 'createdAt'
> & Partial<Pick<AdminCustomerRecord, 'status' | 'totalBookings'>>

type CustomerFilter = 'All' | 'With Bookings' | 'Without Bookings'

function formatDate(value?: string) {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(amount)
}

function getStatusClasses(status: string) {
    switch (status) {
        case 'CONFIRMED':
            return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
        case 'COMPLETED':
            return 'border-blue-500/20 bg-blue-500/10 text-blue-400'
        case 'CANCELLED':
            return 'border-red-500/20 bg-red-500/10 text-red-400'
        default:
            return 'border-white/10 bg-white/5 text-[#A99DA4]'
    }
}

function AdminCustomers() {
    const bookings = useSelector(
        (state: RootState) => state.booking.completedBookings,
    )

    // Registered customers from the admin customer API.
    const [customers, setCustomers] = useState<AdminCustomer[]>([])
    const [loadError, setLoadError] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [statusMessage, setStatusMessage] = useState('')

    useEffect(() => {
        let active = true

        getAdminCustomers()
            .then((records) => {
                if (active) setCustomers(records)
            })
            .catch((error: unknown) => {
                if (active) {
                    setLoadError(error instanceof Error ? error.message : 'Unable to load customers.')
                }
            })
            .finally(() => {
                if (active) setIsLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    // Activate or suspend a customer account.
    async function toggleCustomerStatus(customer: AdminCustomer) {
        const status = customer.status === 'Active' ? 'Suspended' : 'Active'
        setStatusMessage('')

        try {
            await setCustomerStatus(customer.id, status)
            // Update local state only after the server accepted the change.
            setCustomers((current) =>
                current.map((item) => (item.id === customer.id ? { ...item, status } : item)),
            )
            setSelectedCustomer((current) =>
                current?.id === customer.id ? { ...current, status } : current,
            )
        } catch (error) {
            setStatusMessage(error instanceof Error ? error.message : 'Unable to update status.')
        }
    }

    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState<CustomerFilter>('All')
    const [selectedCustomer, setSelectedCustomer] =
        useState<AdminCustomer | null>(null)

    const filteredCustomers = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        return customers.filter((customer) => {
            const customerBookings = bookings.filter(
                (booking) => booking.userId === customer.id,
            )

            const matchesSearch =
                !keyword ||
                customer.fullName.toLowerCase().includes(keyword) ||
                customer.email.toLowerCase().includes(keyword) ||
                customer.phone.includes(keyword)

            const matchesFilter =
                filter === 'All' ||
                (filter === 'With Bookings' &&
                    customerBookings.length > 0) ||
                (filter === 'Without Bookings' &&
                    customerBookings.length === 0)

            return matchesSearch && matchesFilter
        })
    }, [customers, bookings, search, filter])

    const selectedCustomerBookings = useMemo(
        () =>
            selectedCustomer
                ? bookings.filter(
                      (booking) =>
                          booking.userId === selectedCustomer.id,
                  )
                : [],
        [selectedCustomer, bookings],
    )

    const totalBookings = customers.reduce(
        (total, customer) =>
            total +
            bookings.filter(
                (booking) => booking.userId === customer.id,
            ).length,
        0,
    )

    const customersWithBookings = customers.filter((customer) =>
        bookings.some((booking) => booking.userId === customer.id),
    ).length

    const totalSpending = customers.reduce(
        (total, customer) =>
            total +
            bookings
                .filter(
                    (booking) =>
                        booking.userId === customer.id &&
                        booking.bookingStatus !== 'CANCELLED',
                )
                .reduce(
                    (customerTotal, booking) =>
                        customerTotal + booking.totalAmount,
                    0,
                ),
        0,
    )

    const renderBookingHistory = (
        customerBookings: CustomerBooking[],
    ) => {
        if (customerBookings.length === 0) {
            return (
                <div className="rounded-xl border border-white/[0.07] p-5 text-center">
                    <p className="text-sm text-[#8D8188]">
                        No booking history available for this customer.
                    </p>
                </div>
            )
        }

        return (
            <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
                <table className="w-full min-w-[650px] text-left">
                    <thead>
                        <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-[#766B72]">
                            <th className="px-4 py-3 font-semibold">
                                Booking
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Event
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Tickets
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Amount
                            </th>
                            <th className="px-4 py-3 font-semibold">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {customerBookings.map((booking) => (
                            <tr
                                key={booking.id}
                                className="border-b border-white/[0.04] last:border-0"
                            >
                                <td className="px-4 py-4">
                                    <p className="text-xs font-semibold text-[#F5F0F1]">
                                        {booking.bookingReference}
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#8D8188]">
                                        {formatDate(booking.bookingDate)}
                                    </p>
                                </td>

                                <td className="px-4 py-4">
                                    <p className="text-sm font-medium text-[#C7BBC2]">
                                        {booking.eventName}
                                    </p>
                                    <p className="mt-1 text-xs text-[#8D8188]">
                                        {booking.city}
                                    </p>
                                </td>

                                <td className="px-4 py-4 text-sm text-[#C7BBC2]">
                                    {booking.ticketCount}
                                </td>

                                <td className="px-4 py-4 text-sm font-semibold text-[#C7BBC2]">
                                    {formatCurrency(booking.totalAmount)}
                                </td>

                                <td className="px-4 py-4">
                                    <span
                                        className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusClasses(
                                            booking.bookingStatus,
                                        )}`}
                                    >
                                        {booking.bookingStatus}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Page Introduction */}
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold">
                        Registered Customers
                    </h2>

                    <p className="mt-2 text-sm text-[#998A90]">
                        View customer accounts, booking activity and
                        customer information.
                    </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#121219] px-5 py-3">
                    <p className="text-xs text-[#998A90]">
                        Total Customers
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                        {customers.length}
                    </p>
                </div>
            </section>

            {/* Customer Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Registered Customers
                    </p>
                    <p className="mt-3 text-3xl font-bold">
                        {customers.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Customers With Bookings
                    </p>
                    <p className="mt-3 text-3xl font-bold text-blue-400">
                        {customersWithBookings}
                    </p>
                </div>

                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Total Bookings
                    </p>
                    <p className="mt-3 text-3xl font-bold text-emerald-400">
                        {totalBookings}
                    </p>
                </div>

                <div className="rounded-2xl border border-[#E05268]/15 bg-[#E05268]/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Customer Spending
                    </p>
                    <p className="mt-3 text-2xl font-bold text-[#FF7185]">
                        {formatCurrency(totalSpending)}
                    </p>
                </div>
            </section>

            {/* API Integration Notice */}
            <section
                className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.04] p-5"
                role="status"
            >
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-amber-400">
                        &#9432;
                    </span>

                    <div>
                        <p className="text-sm font-semibold text-amber-300">
                            Customer directory API integration pending
                        </p>

                        <p className="mt-2 text-sm leading-6 text-[#A99DA4]">
                            The customer directory is ready for integration.
                            Registered customer records will appear here
                            once the admin customer-list API is connected.
                            No demonstration users are being presented as
                            real registered customers.
                        </p>
                    </div>
                </div>
            </section>

            {/* Customer Directory */}
            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121219]">
                <div className="border-b border-white/[0.07] p-5 sm:p-6">
                    <div>
                        <h2 className="font-semibold">
                            Customer Directory
                        </h2>

                        <p className="mt-1 text-xs text-[#8D8188]">
                            {filteredCustomers.length} customers found
                        </p>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search name, email or phone..."
                            aria-label="Search customers"
                            className="min-w-0 flex-1 rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#62575E] focus:border-[#E05268]/60"
                        />

                        <select
                            value={filter}
                            onChange={(event) =>
                                setFilter(
                                    event.target.value as CustomerFilter,
                                )
                            }
                            aria-label="Filter customers"
                            className="rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-[#C7BBC2] outline-none focus:border-[#E05268]/60"
                        >
                            <option value="All">All Customers</option>
                            <option value="With Bookings">
                                With Bookings
                            </option>
                            <option value="Without Bookings">
                                Without Bookings
                            </option>
                        </select>
                    </div>
                </div>

                {filteredCustomers.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025] text-2xl text-[#8D8188]">
                            &#128100;
                        </div>

                        <p className="mt-5 font-semibold">
                            {isLoading
                                ? 'Loading customers...'
                                : loadError
                                    ? 'Unable to load customers'
                                    : search || filter !== 'All'
                                        ? 'No customers found'
                                        : 'Customer directory is empty'}
                        </p>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8D8188]">
                            {loadError
                                ? loadError
                                : search || filter !== 'All'
                                    ? 'Try changing your search keyword or selected filter.'
                                    : 'Registered customers will appear here.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.15em] text-[#766B72]">
                                    <th className="px-6 py-4 font-semibold">
                                        Customer
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Contact
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Bookings
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Registered
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((customer) => {
                                    const customerBookings = bookings.filter(
                                        (booking) =>
                                            booking.userId === customer.id,
                                    )

                                    return (
                                        <tr
                                            key={customer.id}
                                            className="border-b border-white/[0.04] last:border-0 transition hover:bg-white/[0.02]"
                                        >
                                            <td className="px-6 py-5">
                                                <p className="text-sm font-semibold">
                                                    {customer.fullName}
                                                </p>
                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {customer.id}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5">
                                                <p className="text-sm text-[#C7BBC2]">
                                                    {customer.email}
                                                </p>
                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {customer.phone}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5">
                                                <p className="text-sm font-semibold">
                                                    {customerBookings.length}
                                                </p>
                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {customerBookings.filter(
                                                        (booking) =>
                                                            booking.bookingStatus ===
                                                            'CONFIRMED',
                                                    ).length}{' '}
                                                    confirmed
                                                </p>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-[#A99DA4]">
                                                {formatDate(customer.createdAt)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedCustomer(
                                                            customer,
                                                        )
                                                    }
                                                    className="rounded-lg border border-[#E05268]/25 bg-[#E05268]/[0.07] px-3 py-2 text-xs font-semibold text-[#FF7185] transition hover:bg-[#E05268]/15"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Customer Details Modal */}
            {selectedCustomer && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedCustomer(null)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="customer-details-title"
                        className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#14141C] shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between border-b border-white/[0.07] p-6">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E05268]">
                                    Customer Profile
                                </p>

                                <h2
                                    id="customer-details-title"
                                    className="mt-2 text-xl font-bold"
                                >
                                    {selectedCustomer.fullName}
                                </h2>

                                <p className="mt-1 text-sm text-[#998A90]">
                                    Registered customer · {selectedCustomer.status ?? 'Active'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => void toggleCustomerStatus(selectedCustomer)}
                                    className="mt-3 rounded-lg border border-[#E05268]/30 px-3 py-1.5 text-xs font-semibold text-[#F0B8C1] hover:bg-[#E05268]/10"
                                >
                                    {selectedCustomer.status === 'Active' || !selectedCustomer.status
                                        ? 'Suspend Account'
                                        : 'Activate Account'}
                                </button>

                                {statusMessage && (
                                    <p role="alert" className="mt-2 text-xs text-red-300">
                                        {statusMessage}
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedCustomer(null)}
                                aria-label="Close customer details"
                                className="rounded-lg px-3 py-2 text-xl text-[#998A90] hover:bg-white/[0.06] hover:text-white"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="space-y-7 p-6">
                            {/* Customer Information */}
                            <section>
                                <h3 className="mb-5 font-semibold">
                                    Personal Information
                                </h3>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Full Name
                                        </p>
                                        <p className="mt-1 text-sm font-medium">
                                            {selectedCustomer.fullName}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Customer ID
                                        </p>
                                        <p className="mt-1 break-all text-sm">
                                            {selectedCustomer.id}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Email Address
                                        </p>
                                        <p className="mt-1 break-all text-sm">
                                            {selectedCustomer.email}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Phone Number
                                        </p>
                                        <p className="mt-1 text-sm">
                                            {selectedCustomer.phone}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Registration Date
                                        </p>
                                        <p className="mt-1 text-sm">
                                            {formatDate(
                                                selectedCustomer.createdAt,
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Total Bookings
                                        </p>
                                        <p className="mt-1 text-sm">
                                            {selectedCustomerBookings.length}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Booking Statistics */}
                            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                                    <p className="text-xs text-[#8D8188]">
                                        Total Bookings
                                    </p>
                                    <p className="mt-2 text-xl font-bold">
                                        {selectedCustomerBookings.length}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-4">
                                    <p className="text-xs text-[#8D8188]">
                                        Confirmed Bookings
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-emerald-400">
                                        {
                                            selectedCustomerBookings.filter(
                                                (booking) =>
                                                    booking.bookingStatus ===
                                                    'CONFIRMED',
                                            ).length
                                        }
                                    </p>
                                </div>

                                <div className="rounded-xl border border-[#E05268]/15 bg-[#E05268]/[0.04] p-4">
                                    <p className="text-xs text-[#8D8188]">
                                        Total Spending
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-[#FF7185]">
                                        {formatCurrency(
                                            selectedCustomerBookings
                                                .filter(
                                                    (booking) =>
                                                        booking.bookingStatus !==
                                                        'CANCELLED',
                                                )
                                                .reduce(
                                                    (total, booking) =>
                                                        total +
                                                        booking.totalAmount,
                                                    0,
                                                ),
                                        )}
                                    </p>
                                </div>
                            </section>

                            {/* Booking History */}
                            <section className="border-t border-white/[0.07] pt-6">
                                <h3 className="font-semibold">
                                    Booking History
                                </h3>

                                <p className="mt-1 mb-5 text-xs text-[#8D8188]">
                                    All bookings associated with this customer.
                                </p>

                                {renderBookingHistory(
                                    selectedCustomerBookings,
                                )}
                            </section>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}

export default AdminCustomers
