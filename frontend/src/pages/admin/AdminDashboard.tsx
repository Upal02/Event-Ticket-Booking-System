// Admin overview. Figures are calculated in the browser from the vendor,
// event and booking data AdminLayout loads into Redux (the /admin/stats
// endpoint is available but not used here).

import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

import type { RootState } from '../../store/store'


function formatDate(date: string) {
    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) {
        return '—'
    }

    return parsed.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function getStatusStyles(status: string) {
    switch (status) {
        case 'Approved':
            return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        case 'Rejected':
            return 'bg-red-500/10 text-red-400 border-red-500/20'
        default:
            return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    }
}

function AdminDashboard() {
    const vendors = useSelector(
        (state: RootState) => state.vendor.profiles,
    )

    const requests = useSelector(
        (state: RootState) => state.vendor.requests,
    )

    const events = useSelector(
        (state: RootState) => state.event.events,
    )

    const bookings = useSelector(
        (state: RootState) => state.booking.completedBookings,
    )

    const pendingRequests = requests.filter(
        (request) => request.status === 'Pending',
    )

    const approvedRequests = requests.filter(
        (request) => request.status === 'Approved',
    )

    const rejectedRequests = requests.filter(
        (request) => request.status === 'Rejected',
    )

    const stats = [
        {
            label: 'Total Vendors',
            value: vendors.length,
            description: 'Registered vendor accounts',
        },
        {
            label: 'Total Event Requests',
            value: requests.length,
            description: 'All submitted requests',
        },
        {
            label: 'Pending Requests',
            value: pendingRequests.length,
            description: 'Waiting for review',
            highlight: true,
        },
        {
            label: 'Approved Requests',
            value: approvedRequests.length,
            description: 'Successfully approved',
        },
        {
            label: 'Managed Events',
            value: events.length,
            description: 'Events in the catalogue',
        },
        {
            label: 'Total Bookings',
            value: bookings.length,
            description: 'Recorded bookings',
        },
    ]

    const recentRequests = [...requests]
        .sort(
            (a, b) =>
                new Date(b.submittedAt).getTime() -
                new Date(a.submittedAt).getTime(),
        )
        .slice(0, 5)

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <section>
                <h2 className="text-xl font-semibold">
                    Welcome back, Administrator
                </h2>

                <p className="mt-2 text-sm text-[#998A90]">
                    Here's what's happening across EVENTSPACE.
                </p>
            </section>

            {/* Summary Cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5 transition hover:border-white/[0.14]"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium text-[#A99DA4]">
                                {stat.label}
                            </p>

                            {stat.highlight && (
                                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-400">
                                    Attention
                                </span>
                            )}
                        </div>

                        <p className="mt-5 text-3xl font-bold tracking-tight">
                            {stat.value}
                        </p>

                        <p className="mt-2 text-xs text-[#766B72]">
                            {stat.description}
                        </p>
                    </div>
                ))}
            </section>

            {/* Request Summary */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.04] p-5">
                    <p className="text-sm text-[#B9A9A0]">
                        Awaiting Review
                    </p>

                    <p className="mt-3 text-2xl font-bold text-amber-400">
                        {pendingRequests.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] p-5">
                    <p className="text-sm text-[#B9A9A0]">
                        Approved
                    </p>

                    <p className="mt-3 text-2xl font-bold text-emerald-400">
                        {approvedRequests.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-5">
                    <p className="text-sm text-[#B9A9A0]">
                        Rejected
                    </p>

                    <p className="mt-3 text-2xl font-bold text-red-400">
                        {rejectedRequests.length}
                    </p>
                </div>
            </section>

            {/* Recent Event Requests */}
            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121219]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold">
                            Recent Event Requests
                        </h2>

                        <p className="mt-1 text-xs text-[#8D8188]">
                            Latest submissions from vendors
                        </p>
                    </div>

                    <Link
                        to="/admin/requests"
                        className="text-xs font-semibold text-[#FF7185] transition hover:text-white"
                    >
                        View All Requests →
                    </Link>
                </div>

                {recentRequests.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-[#B9AEB4]">
                            No event requests yet
                        </p>

                        <p className="mt-2 text-xs text-[#766B72]">
                            Vendor submissions will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.15em] text-[#766B72]">
                                    <th className="px-6 py-4 font-semibold">
                                        Event
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Vendor
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Submitted
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentRequests.map((request) => {
                                    const vendor = vendors.find(
                                        (item) => item.id === request.vendorId,
                                    )

                                    return (
                                        <tr
                                            key={request.id}
                                            className="border-b border-white/[0.04] last:border-0 transition hover:bg-white/[0.02]"
                                        >
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-semibold text-[#F5F0F1]">
                                                    {request.title}
                                                </p>

                                                <p className="mt-1 text-xs text-[#766B72]">
                                                    {request.category}
                                                </p>
                                            </td>

                                            <td className="px-6 py-4">
                                                <p className="text-sm text-[#C6BAC1]">
                                                    {vendor?.businessName ?? 'Unknown vendor'}
                                                </p>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-[#998A90]">
                                                {formatDate(request.submittedAt)}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyles(request.status)}`}
                                                >
                                                    {request.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <p className="text-center text-xs text-[#62575E]">
                EVENTSPACE Administration Panel
            </p>
        </div>
    )
}

export default AdminDashboard
