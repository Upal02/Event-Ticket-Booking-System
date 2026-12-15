// Platform reports computed in the browser from the Redux data loaded by
// AdminLayout: request, event, category and booking breakdowns.

import { useMemo } from 'react'
import { useSelector } from 'react-redux'

import type { RootState } from '../../store/store'

function formatNumber(value: number): string {
    return new Intl.NumberFormat('en-IN').format(value)
}

function StatCard({
    label,
    value,
    description,
}: {
    label: string
    value: string | number
    description: string
}) {
    return (
        <div className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5">
            <p className="text-sm font-medium text-[#A99DA4]">{label}</p>
            <p className="mt-4 text-3xl font-bold text-[#F5F0F1]">{value}</p>
            <p className="mt-2 text-xs text-[#766B72]">{description}</p>
        </div>
    )
}

function BreakdownCard({
    title,
    description,
    items,
}: {
    title: string
    description: string
    items: { label: string; value: number; color: string }[]
}) {
    const total = items.reduce((sum, item) => sum + item.value, 0)

    return (
        <section className="rounded-2xl border border-white/[0.07] bg-[#121219] p-6">
            <h2 className="text-base font-semibold text-[#F5F0F1]">{title}</h2>
            <p className="mt-1 text-xs text-[#8D8188]">{description}</p>

            <div className="mt-6 space-y-5">
                {items.map((item) => (
                    <div key={item.label}>
                        <div className="mb-2 flex justify-between gap-3">
                            <span className="text-sm text-[#C6BAC1]">{item.label}</span>
                            <span className="text-sm font-semibold text-white">
                                {formatNumber(item.value)}
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                                className={`h-full rounded-full ${item.color}`}
                                style={{
                                    width: total === 0
                                        ? '0%'
                                        : `${(item.value / total) * 100}%`,
                                }}
                            />
                        </div>
                    </div>
                ))}
            </div>

            {total === 0 && (
                <p className="mt-5 text-center text-xs text-[#766B72]">
                    No data available yet.
                </p>
            )}
        </section>
    )
}

function AdminReports() {
    const vendors = useSelector((state: RootState) => state.vendor.profiles)
    const requests = useSelector((state: RootState) => state.vendor.requests)
    const events = useSelector((state: RootState) => state.event.events)
    const bookings = useSelector(
        (state: RootState) => state.booking.completedBookings
    )

    const report = useMemo(() => {
        const published = events.filter((event) => event.status === 'Published')
        const drafts = events.filter((event) => event.status === 'Draft')
        const cancelled = events.filter((event) => event.status === 'Cancelled')

        const pending = requests.filter((item) => item.status === 'Pending')
        const approved = requests.filter((item) => item.status === 'Approved')
        const rejected = requests.filter((item) => item.status === 'Rejected')

        const categories = [
            'Concert',
            'Movie',
            'Private Event',
        ] as const

        const categoryCounts = categories.map((category) => ({
            label: category,
            value: events.filter((event) => event.category === category).length,
            color: category === 'Concert'
                ? 'bg-[#E05268]'
                : category === 'Movie'
                    ? 'bg-violet-500'
                    : 'bg-sky-500',
        }))

        const cities = Object.entries(
            events.reduce<Record<string, number>>((result, event) => {
                result[event.city] = (result[event.city] ?? 0) + 1
                return result
            }, {})
        )
            .map(([city, count]) => ({ city, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)

        return {
            published,
            drafts,
            cancelled,
            pending,
            approved,
            rejected,
            categoryCounts,
            cities,
        }
    }, [events, requests])

    // Builds a CSV summary and downloads it via a temporary object URL.
    // The leading \uFEFF byte-order mark helps Excel read it as UTF-8.
    const handleExport = () => {
        const rows = [
            ['EVENTSPACE ADMIN REPORT'],
            ['Metric', 'Value'],
            ['Total Vendors', vendors.length],
            ['Total Events', events.length],
            ['Total Bookings', bookings.length],
            ['Total Requests', requests.length],
            ['Pending Requests', report.pending.length],
            ['Approved Requests', report.approved.length],
            ['Rejected Requests', report.rejected.length],
            ['Published Events', report.published.length],
            ['Draft Events', report.drafts.length],
            ['Cancelled Events', report.cancelled.length],
            [],
            ['Category', 'Events'],
            ...report.categoryCounts.map((item) => [item.label, item.value]),
            [],
            ['City', 'Events'],
            ...report.cities.map((item) => [item.city, item.count]),
        ]

        const csv = rows.map((row) =>
            row.map((value) =>
                `"${String(value ?? '').replace(/"/g, '""')}"`
            ).join(',')
        ).join('\n')

        const blob = new Blob(['\uFEFF' + csv], {
            type: 'text/csv;charset=utf-8;',
        })

        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')

        anchor.href = url
        anchor.download = 'eventspace-admin-report.csv'
        document.body.appendChild(anchor)
        anchor.click()
        document.body.removeChild(anchor)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-8">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-semibold text-[#F5F0F1]">
                        Reports & Analytics
                    </h2>
                    <p className="mt-2 text-sm text-[#998A90]">
                        An overview of EVENTSPACE platform activity.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleExport}
                    className="rounded-xl bg-[#E05268] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94359]"
                >
                    Export Report CSV
                </button>
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total Vendors" value={vendors.length} description="Registered vendor profiles" />
                <StatCard label="Total Events" value={events.length} description="Events in Redux catalogue" />
                <StatCard label="Total Bookings" value={bookings.length} description="Completed Redux bookings" />
                <StatCard label="Total Requests" value={requests.length} description="All vendor submissions" />
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Published Events" value={report.published.length} description="Published events" />
                <StatCard label="Draft Events" value={report.drafts.length} description="Unpublished events" />
                <StatCard label="Pending Requests" value={report.pending.length} description="Awaiting review" />
                <StatCard
                    label="Approval Rate"
                    value={requests.length === 0 ? '0%' : `${Math.round((report.approved.length / requests.length) * 100)}%`}
                    description="Approved requests / all requests"
                />
            </section>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <BreakdownCard
                    title="Event Categories"
                    description="Events by category"
                    items={report.categoryCounts}
                />

                <BreakdownCard
                    title="Publication Status"
                    description="Current event status"
                    items={[
                        { label: 'Published', value: report.published.length, color: 'bg-emerald-500' },
                        { label: 'Draft', value: report.drafts.length, color: 'bg-amber-500' },
                        { label: 'Cancelled', value: report.cancelled.length, color: 'bg-red-500' },
                    ]}
                />

                <BreakdownCard
                    title="Vendor Request Status"
                    description="Request approval progress"
                    items={[
                        { label: 'Approved', value: report.approved.length, color: 'bg-emerald-500' },
                        { label: 'Pending', value: report.pending.length, color: 'bg-amber-500' },
                        { label: 'Rejected', value: report.rejected.length, color: 'bg-red-500' },
                    ]}
                />

                <section className="rounded-2xl border border-white/[0.07] bg-[#121219] p-6">
                    <h2 className="text-base font-semibold text-[#F5F0F1]">Top Event Cities</h2>
                    <p className="mt-1 text-xs text-[#8D8188]">Ranked by event count</p>

                    {report.cities.length === 0 ? (
                        <p className="mt-8 text-center text-xs text-[#766B72]">
                            No event data available.
                        </p>
                    ) : (
                        <div className="mt-5 space-y-4">
                            {report.cities.map((item, index) => (
                                <div
                                    key={item.city}
                                    className="flex items-center justify-between border-b border-white/[0.05] pb-3 last:border-0"
                                >
                                    <span className="text-sm text-[#C6BAC1]">
                                        {index + 1}. {item.city}
                                    </span>
                                    <span className="text-sm font-semibold text-white">
                                        {item.count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5">
                <h2 className="text-sm font-semibold text-[#F5F0F1]">
                    Report Information
                </h2>
                <p className="mt-2 text-xs leading-6 text-[#8D8188]">
                    Data is calculated from current Redux application state.
                    Revenue analytics are excluded until a verified booking
                    revenue source is established. Customer registration
                    analytics are also excluded until live customer data
                    is available.
                </p>
            </section>
        </div>
    )
}

export default AdminReports
