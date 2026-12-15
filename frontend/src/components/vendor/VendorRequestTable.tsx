// Table of the vendor's event requests with status filter tabs.

import { useMemo, useState } from 'react'

import type { VendorEventRequest } from '../../types/vendor/vendor'

import VendorStatusBadge from './VendorStatusBadge'

type RequestFilter = 'All' | 'Pending' | 'Approved' | 'Rejected'

interface VendorRequestTableProps {
    requests: VendorEventRequest[]
    onViewDetails: (request: VendorEventRequest) => void
}

const filters: RequestFilter[] = [
    'All',
    'Pending',
    'Approved',
    'Rejected',
]

function formatDate(dateString: string): string {
    const date = new Date(`${dateString}T00:00:00`)

    if (Number.isNaN(date.getTime())) {
        return dateString
    }

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

// Submission dates are full ISO timestamps, so they are parsed as-is.
function formatSubmissionDate(dateString: string): string {
    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
        return dateString
    }

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function VendorRequestTable({
    requests,
    onViewDetails,
}: VendorRequestTableProps) {
    const [activeFilter, setActiveFilter] =
        useState<RequestFilter>('All')

    const filteredRequests = useMemo(() => {
        if (activeFilter === 'All') {
            return requests
        }

        return requests.filter(
            (request) => request.status === activeFilter,
        )
    }, [requests, activeFilter])

    const filterCounts = useMemo(() => ({
        All: requests.length,
        Pending: requests.filter(
            (request) => request.status === 'Pending',
        ).length,
        Approved: requests.filter(
            (request) => request.status === 'Approved',
        ).length,
        Rejected: requests.filter(
            (request) => request.status === 'Rejected',
        ).length,
    }), [requests])

    return (
        <section className="space-y-5">
            {/* Heading */}
            <div>
                <h2 className="text-lg font-semibold text-[#F5F0F1]">
                    Event Requests
                </h2>

                <p className="mt-1 text-sm text-[#998A90]">
                    View and track the status of your submitted event proposals.
                </p>
            </div>

            {/* Filters */}
            <div className="
                flex flex-wrap gap-2
                border-b border-[#33252B] pb-4
            ">
                {filters.map((filter) => {
                    const isActive = activeFilter === filter

                    return (
                        <button
                            key={filter}
                            type="button"
                            onClick={() => setActiveFilter(filter)}
                            aria-pressed={isActive}
                            className={`
                                inline-flex items-center gap-2
                                rounded-xl border px-4 py-2
                                text-xs font-medium
                                transition duration-200
                                ${
                                    isActive
                                        ? 'border-[#B4233B]/40 bg-[#B4233B]/15 text-[#F0B8C1]'
                                        : 'border-[#33252B] bg-[#19151A] text-[#998A90] hover:bg-[#241B21] hover:text-[#F5F0F1]'
                                }
                            `}
                        >
                            {filter}

                            <span className={`
                                rounded-md px-1.5 py-0.5 text-[10px]
                                ${
                                    isActive
                                        ? 'bg-[#B4233B]/20 text-[#F0B8C1]'
                                        : 'bg-[#241B21] text-[#998A90]'
                                }
                            `}>
                                {filterCounts[filter]}
                            </span>
                        </button>
                    )
                })}
            </div>

            {/* Desktop table */}
            <div className="
                hidden overflow-hidden rounded-2xl
                border border-[#33252B] bg-[#19151A]
                md:block
            ">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="
                                border-b border-[#33252B]
                                bg-[#0B0B10]/50
                            ">
                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    Event
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    City
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    Event Date
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    Submitted
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    Status
                                </th>

                                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#998A90]">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredRequests.map((request) => (
                                <tr
                                    key={request.id}
                                    className="
                                        border-b border-[#33252B]/70
                                        last:border-0
                                        transition hover:bg-[#241B21]/50
                                    "
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={request.image}
                                                alt=""
                                                className="
                                                    h-11 w-14 rounded-lg
                                                    border border-[#33252B]
                                                    object-cover
                                                "
                                            />

                                            <div className="min-w-0">
                                                <p className="max-w-[220px] truncate text-sm font-medium text-[#F5F0F1]">
                                                    {request.title}
                                                </p>

                                                <p className="mt-1 text-xs text-[#998A90]">
                                                    {request.category}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-[#D8C8CC]">
                                        {request.venue.city}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-[#D8C8CC]">
                                        {formatDate(request.date)}
                                    </td>

                                    <td className="px-5 py-4 text-sm text-[#998A90]">
                                        {formatSubmissionDate(request.submittedAt)}
                                    </td>

                                    <td className="px-5 py-4">
                                        <VendorStatusBadge
                                            status={request.status}
                                        />
                                    </td>

                                    <td className="px-5 py-4">
                                        <button
                                            type="button"
                                            onClick={() => onViewDetails(request)}
                                            className="
                                                rounded-lg border
                                                border-[#B4233B]/30
                                                px-3 py-2 text-xs font-medium
                                                text-[#F0B8C1]
                                                transition hover:bg-[#B4233B]/10
                                            "
                                        >
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
                {filteredRequests.map((request) => (
                    <article
                        key={request.id}
                        className="
                            rounded-2xl border border-[#33252B]
                            bg-[#19151A] p-4
                        "
                    >
                        <div className="flex items-start gap-3">
                            <img
                                src={request.image}
                                alt=""
                                className="
                                    h-16 w-20 shrink-0 rounded-lg
                                    border border-[#33252B]
                                    object-cover
                                "
                            />

                            <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-semibold text-[#F5F0F1]">
                                    {request.title}
                                </h3>

                                <p className="mt-1 text-xs text-[#998A90]">
                                    {request.category}
                                </p>

                                <div className="mt-2">
                                    <VendorStatusBadge
                                        status={request.status}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="
                            mt-4 grid grid-cols-2 gap-3
                            border-t border-[#33252B] pt-4
                        ">
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-[#998A90]">
                                    City
                                </p>

                                <p className="mt-1 text-xs text-[#D8C8CC]">
                                    {request.venue.city}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-[#998A90]">
                                    Event Date
                                </p>

                                <p className="mt-1 text-xs text-[#D8C8CC]">
                                    {formatDate(request.date)}
                                </p>
                            </div>

                            <div className="col-span-2">
                                <p className="text-[10px] uppercase tracking-wider text-[#998A90]">
                                    Submitted
                                </p>

                                <p className="mt-1 text-xs text-[#D8C8CC]">
                                    {formatSubmissionDate(request.submittedAt)}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => onViewDetails(request)}
                            className="
                                mt-4 w-full rounded-xl
                                border border-[#B4233B]/30
                                bg-[#B4233B]/10 px-4 py-2.5
                                text-xs font-medium text-[#F0B8C1]
                                transition hover:bg-[#B4233B]/20
                            "
                        >
                            View Details
                        </button>
                    </article>
                ))}
            </div>

            {/* Empty state */}
            {filteredRequests.length === 0 && (
                <div className="
                    rounded-2xl border border-dashed
                    border-[#33252B] bg-[#19151A]/60
                    px-5 py-12 text-center
                ">
                    <div className="
                        mx-auto flex h-12 w-12 items-center justify-center
                        rounded-xl bg-[#B4233B]/10
                        text-xl text-[#E05268]
                    ">
                        ◷
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-[#F5F0F1]">
                        No {activeFilter === 'All' ? '' : activeFilter.toLowerCase()} requests found
                    </h3>

                    <p className="mt-2 text-xs text-[#998A90]">
                        {activeFilter === 'All'
                            ? 'Your submitted event requests will appear here.'
                            : `You currently have no ${activeFilter.toLowerCase()} event requests.`}
                    </p>
                </div>
            )}
        </section>
    )
}

export default VendorRequestTable
