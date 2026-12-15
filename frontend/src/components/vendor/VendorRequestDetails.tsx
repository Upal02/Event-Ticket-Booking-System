// Read-only view of one submitted event request: event info, venue, ticket
// categories, review status and admin remarks.

import type { VendorEventRequest } from '../../types/vendor/vendor'

import VendorStatusBadge from './VendorStatusBadge'

interface VendorRequestDetailsProps {
    request: VendorEventRequest
    onBack: () => void
}

// Event dates are plain YYYY-MM-DD; adding T00:00:00 parses them as local
// time so the displayed day does not shift by time zone.
function formatDate(dateString: string): string {
    const date = new Date(`${dateString}T00:00:00`)

    if (Number.isNaN(date.getTime())) {
        return dateString
    }

    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

function formatDateTime(dateString: string): string {
    const date = new Date(dateString)

    if (Number.isNaN(date.getTime())) {
        return dateString
    }

    return date.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(amount)
}

const labelClass =
    'text-xs font-medium uppercase tracking-wider text-[#998A90]'

const valueClass = 'mt-1.5 text-sm text-[#F5F0F1]'

function VendorRequestDetails({
    request,
    onBack,
}: VendorRequestDetailsProps) {
    const totalTickets = request.ticketCategories.reduce(
        (total, ticket) => total + ticket.quantity,
        0,
    )

    const totalInventoryValue = request.ticketCategories.reduce(
        (total, ticket) => total + ticket.price * ticket.quantity,
        0,
    )

    return (
        <div className="space-y-6">

            {/* Navigation */}
            <button
                type="button"
                onClick={onBack}
                className="
                    inline-flex items-center gap-2
                    text-sm font-medium text-[#F0B8C1]
                    transition hover:text-[#E05268]
                "
            >
                <span aria-hidden="true">←</span>
                Back to Requests
            </button>

            {/* Request heading */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5 sm:p-6
            ">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <p className={labelClass}>
                            Event Request
                        </p>

                        <h1 className="mt-2 text-xl font-semibold text-[#F5F0F1] sm:text-2xl">
                            {request.title}
                        </h1>

                        <p className="mt-2 text-sm text-[#998A90]">
                            {request.category} · {request.venue.city}
                        </p>
                    </div>

                    <VendorStatusBadge status={request.status} />
                </div>

                <div className="
                    mt-5 flex flex-wrap gap-x-6 gap-y-3
                    border-t border-[#33252B] pt-5
                ">
                    <div>
                        <p className={labelClass}>
                            Request ID
                        </p>

                        <p className="mt-1 text-xs text-[#D8C8CC]">
                            {request.id}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Submitted On
                        </p>

                        <p className="mt-1 text-xs text-[#D8C8CC]">
                            {formatDateTime(request.submittedAt)}
                        </p>
                    </div>

                    {request.reviewedAt && (
                        <div>
                            <p className={labelClass}>
                                Reviewed On
                            </p>

                            <p className="mt-1 text-xs text-[#D8C8CC]">
                                {formatDateTime(request.reviewedAt)}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Event poster */}
            <section className="
                overflow-hidden rounded-2xl
                border border-[#33252B] bg-[#19151A]
            ">
                <div className="border-b border-[#33252B] p-5">
                    <h2 className="font-semibold text-[#F5F0F1]">
                        Event Poster
                    </h2>
                </div>

                <div className="bg-[#0B0B10]">
                    <img
                        src={request.image}
                        alt={`${request.title} event poster`}
                        className="
                            mx-auto max-h-[420px] w-full
                            object-contain
                        "
                    />
                </div>
            </section>

            {/* Event description */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5 sm:p-6
            ">
                <h2 className="font-semibold text-[#F5F0F1]">
                    Event Information
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <p className={labelClass}>
                            Event Title
                        </p>

                        <p className={valueClass}>
                            {request.title}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Category
                        </p>

                        <p className={valueClass}>
                            {request.category}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Event Date
                        </p>

                        <p className={valueClass}>
                            {formatDate(request.date)}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Event Timing
                        </p>

                        <p className={valueClass}>
                            {request.startTime} – {request.endTime}
                        </p>
                    </div>
                </div>

                <div className="mt-5 border-t border-[#33252B] pt-5">
                    <p className={labelClass}>
                        Description
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#D8C8CC]">
                        {request.description}
                    </p>
                </div>
            </section>

            {/* Venue information */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5 sm:p-6
            ">
                <h2 className="font-semibold text-[#F5F0F1]">
                    Venue Information
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <p className={labelClass}>
                            Venue Name
                        </p>

                        <p className={valueClass}>
                            {request.venue.venueName}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Venue Type
                        </p>

                        <p className={valueClass}>
                            {request.venue.venueType}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            City
                        </p>

                        <p className={valueClass}>
                            {request.venue.city}
                        </p>
                    </div>

                    <div>
                        <p className={labelClass}>
                            Venue Capacity
                        </p>

                        <p className={valueClass}>
                            {request.venue.capacity.toLocaleString('en-IN')} people
                        </p>
                    </div>
                </div>

                <div className="mt-5 border-t border-[#33252B] pt-5">
                    <p className={labelClass}>
                        Complete Address
                    </p>

                    <p className={valueClass}>
                        {request.venue.address}
                    </p>
                </div>
            </section>

            {/* Ticket categories */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5 sm:p-6
            ">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-semibold text-[#F5F0F1]">
                            Ticket Categories
                        </h2>

                        <p className="mt-1 text-xs text-[#998A90]">
                            Proposed ticket pricing and inventory.
                        </p>
                    </div>

                    <span className="rounded-lg bg-[#B4233B]/10 px-3 py-2 text-xs font-medium text-[#F0B8C1]">
                        {totalTickets.toLocaleString('en-IN')} tickets
                    </span>
                </div>

                <div className="mt-5 space-y-3">
                    {request.ticketCategories.map((ticket, index) => (
                        <div
                            key={ticket.id}
                            className="
                                rounded-xl border border-[#33252B]
                                bg-[#0B0B10]/50 p-4
                            "
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-[#F5F0F1]">
                                        {ticket.name}
                                    </p>

                                    {ticket.description && (
                                        <p className="mt-1 text-xs text-[#998A90]">
                                            {ticket.description}
                                        </p>
                                    )}
                                </div>

                                <p className="text-sm font-semibold text-[#F0B8C1]">
                                    {formatCurrency(ticket.price)}
                                </p>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-5 border-t border-[#33252B] pt-3">
                                <p className="text-xs text-[#998A90]">
                                    Category {index + 1}
                                </p>

                                <p className="text-xs text-[#998A90]">
                                    Quantity:{' '}
                                    <span className="text-[#D8C8CC]">
                                        {ticket.quantity.toLocaleString('en-IN')}
                                    </span>
                                </p>

                                <p className="text-xs text-[#998A90]">
                                    Potential value:{' '}
                                    <span className="text-[#D8C8CC]">
                                        {formatCurrency(ticket.price * ticket.quantity)}
                                    </span>
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="
                    mt-5 flex flex-wrap justify-between gap-3
                    border-t border-[#33252B] pt-5
                ">
                    <p className="text-sm text-[#998A90]">
                        Total proposed inventory value
                    </p>

                    <p className="text-base font-semibold text-[#F0B8C1]">
                        {formatCurrency(totalInventoryValue)}
                    </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-[#998A90]">
                    This is the potential value of all proposed tickets,
                    not actual revenue or confirmed sales.
                </p>
            </section>

            {/* Publication status */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5 sm:p-6
            ">
                <h2 className="font-semibold text-[#F5F0F1]">
                    Publication Status
                </h2>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <VendorStatusBadge
                        status={request.publicationStatus}
                    />

                    <p className="text-xs text-[#998A90]">
                        Event publication is managed separately by the administration.
                    </p>
                </div>
            </section>

            {/* Admin remarks */}
            {request.adminRemarks && (
                <section className="
                    rounded-2xl border border-[#B4233B]/30
                    bg-[#B4233B]/5 p-5 sm:p-6
                ">
                    <div className="flex items-center gap-2">
                        <span className="text-lg text-[#E05268]">
                            !
                        </span>

                        <h2 className="font-semibold text-[#F5F0F1]">
                            Admin Remarks
                        </h2>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#D8C8CC]">
                        {request.adminRemarks}
                    </p>
                </section>
            )}

        </div>
    )
}

export default VendorRequestDetails
