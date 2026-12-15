// Review queue for vendor event requests. An admin opens a request,
// chooses Approve or Reject (with optional remarks) and saves the decision.
// Only Pending requests can be reviewed; publishing happens on the Events page.

import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../../store/store'

import { reviewVendorRequest } from '../../store/vendorSlice'

import type { VendorEventRequest } from '../../types/vendor/vendor'

type RequestFilter = 'All' | 'Pending' | 'Approved' | 'Rejected'
type ReviewDecision = 'Approved' | 'Rejected'

function formatDate(value: string) {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return '—'
    }

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function statusStyles(status: string) {
    switch (status) {
        case 'Approved':
            return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
        case 'Rejected':
            return 'border-red-500/20 bg-red-500/10 text-red-400'
        default:
            return 'border-amber-500/20 bg-amber-500/10 text-amber-400'
    }
}

function AdminEventRequests() {
    const dispatch = useDispatch<AppDispatch>()

    const requests = useSelector(
        (state: RootState) => state.vendor.requests,
    )

    const vendors = useSelector(
        (state: RootState) => state.vendor.profiles,
    )

    const [filter, setFilter] = useState<RequestFilter>('All')

    const [selectedRequest, setSelectedRequest] =
        useState<VendorEventRequest | null>(null)

    const [adminRemarks, setAdminRemarks] = useState('')

    const [reviewDecision, setReviewDecision] =
        useState<ReviewDecision | null>(null)

    const filteredRequests = useMemo(() => {
        return [...requests]
            .filter((request) => {
                return filter === 'All' || request.status === filter
            })
            .sort(
                (a, b) =>
                    new Date(b.submittedAt).getTime() -
                    new Date(a.submittedAt).getTime(),
            )
    }, [requests, filter])

    const counts = {
        All: requests.length,
        Pending: requests.filter(
            (item) => item.status === 'Pending',
        ).length,
        Approved: requests.filter(
            (item) => item.status === 'Approved',
        ).length,
        Rejected: requests.filter(
            (item) => item.status === 'Rejected',
        ).length,
    }

    const selectedVendor = selectedRequest
        ? vendors.find(
              (vendor) => vendor.id === selectedRequest.vendorId,
          )
        : undefined

    function openRequest(request: VendorEventRequest) {
        setSelectedRequest(request)
        setAdminRemarks(request.adminRemarks ?? '')
        setReviewDecision(null)
    }

    function closeRequest() {
        setSelectedRequest(null)
        setAdminRemarks('')
        setReviewDecision(null)
    }

    const [reviewError, setReviewError] = useState('')
    const [isReviewing, setIsReviewing] = useState(false)

    // Saves the decision in the backend; the vendor sees it the next time
    // their dashboard loads.
    async function reviewRequest() {
        if (
            !selectedRequest ||
            selectedRequest.status !== 'Pending' ||
            !reviewDecision ||
            isReviewing
        ) {
            return
        }

        setIsReviewing(true)
        setReviewError('')

        try {
            await dispatch(
                reviewVendorRequest({
                    requestId: selectedRequest.id,
                    decision: reviewDecision,
                    adminRemarks: adminRemarks.trim(),
                }),
            ).unwrap()

            closeRequest()
        } catch (error) {
            setReviewError(
                typeof error === 'string' ? error : 'Unable to save the decision.',
            )
        } finally {
            setIsReviewing(false)
        }
    }

    return (
        <div className="space-y-8">
            {/* Page Introduction */}
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold">
                        Vendor Submissions
                    </h2>

                    <p className="mt-2 text-sm text-[#998A90]">
                        Review and manage event submissions from vendors.
                    </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#121219] px-5 py-3">
                    <p className="text-xs text-[#998A90]">
                        Total Submissions
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                        {requests.length}
                    </p>
                </div>
            </section>

            {/* Status Summary */}
            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {(
                    [
                        ['All', 'All Requests'],
                        ['Pending', 'Pending Review'],
                        ['Approved', 'Approved'],
                        ['Rejected', 'Rejected'],
                    ] as const
                ).map(([status, label]) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setFilter(status)}
                        className={`rounded-2xl border p-5 text-left transition ${
                            filter === status
                                ? 'border-[#E05268]/40 bg-[#E05268]/[0.08]'
                                : 'border-white/[0.07] bg-[#121219] hover:border-white/[0.15]'
                        }`}
                    >
                        <p className="text-sm text-[#A99DA4]">
                            {label}
                        </p>

                        <p className="mt-3 text-3xl font-bold">
                            {counts[status]}
                        </p>
                    </button>
                ))}
            </section>

            {/* Request List */}
            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121219]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
                    <div>
                        <h2 className="font-semibold">
                            Vendor Submissions
                        </h2>

                        <p className="mt-1 text-xs text-[#8D8188]">
                            Select a submission to inspect its details.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {(
                            ['All', 'Pending', 'Approved', 'Rejected'] as const
                        ).map((item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => setFilter(item)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                    filter === item
                                        ? 'bg-[#B4233B] text-white'
                                        : 'border border-white/[0.08] text-[#A99DA4] hover:bg-white/[0.05]'
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredRequests.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <p className="text-base font-semibold">
                            No requests found
                        </p>

                        <p className="mt-2 text-sm text-[#8D8188]">
                            There are no submissions in this category.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-white/[0.05]">
                        {filteredRequests.map((request) => {
                            const vendor = vendors.find(
                                (item) => item.id === request.vendorId,
                            )

                            return (
                                <button
                                    key={request.id}
                                    type="button"
                                    onClick={() => openRequest(request)}
                                    className="flex w-full flex-wrap items-center gap-4 px-5 py-5 text-left transition hover:bg-white/[0.025] sm:px-6"
                                >
                                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.04]">
                                        <img
                                            src={request.image}
                                            alt={request.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">
                                            {request.title}
                                        </p>

                                        <p className="mt-1 text-xs text-[#A99DA4]">
                                            {vendor?.businessName ?? 'Unknown Vendor'}
                                        </p>

                                        <p className="mt-1 text-xs text-[#766B72]">
                                            {request.category} · {request.venue.city}
                                        </p>
                                    </div>

                                    <div className="text-left sm:text-right">
                                        <span
                                            className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold ${statusStyles(request.status)}`}
                                        >
                                            {request.status}
                                        </span>

                                        <p className="mt-2 text-xs text-[#766B72]">
                                            {formatDate(request.submittedAt)}
                                        </p>
                                    </div>

                                    <span className="hidden text-[#766B72] sm:block">
                                        →
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* Request Details Modal */}
            {selectedRequest && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                    onClick={closeRequest}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="request-details-title"
                        className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#14141C] shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-7">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E05268]">
                                    Event Submission Details
                                </p>

                                <h2
                                    id="request-details-title"
                                    className="mt-2 text-xl font-bold"
                                >
                                    {selectedRequest.title}
                                </h2>

                                <p className="mt-1 text-xs text-[#998A90]">
                                    Request ID: {selectedRequest.id}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeRequest}
                                aria-label="Close request details"
                                className="rounded-lg px-3 py-2 text-xl text-[#998A90] transition hover:bg-white/[0.06] hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-7 p-5 sm:p-7">
                            {/* Event Poster */}
                            <img
                                src={selectedRequest.image}
                                alt={selectedRequest.title}
                                className="max-h-64 w-full rounded-xl border border-white/[0.08] object-cover"
                            />

                            {/* Event and Vendor Information */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Vendor
                                    </p>

                                    <p className="mt-1 text-sm font-semibold">
                                        {selectedVendor?.businessName ?? 'Unknown Vendor'}
                                    </p>

                                    <p className="mt-1 text-xs text-[#998A90]">
                                        {selectedVendor?.ownerName ?? '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Vendor Contact
                                    </p>

                                    <p className="mt-1 break-all text-sm">
                                        {selectedVendor?.email ?? '—'}
                                    </p>

                                    <p className="mt-1 text-xs text-[#998A90]">
                                        {selectedVendor?.phone ?? '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Category
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {selectedRequest.category}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Event Date
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {formatDate(selectedRequest.date)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Start and End Time
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {selectedRequest.startTime} – {selectedRequest.endTime}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Submitted
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {formatDate(selectedRequest.submittedAt)}
                                    </p>
                                </div>
                            </div>

                            {/* Event Description */}
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#766B72]">
                                    Description
                                </p>

                                <p className="whitespace-pre-wrap text-sm leading-7 text-[#C7BBC2]">
                                    {selectedRequest.description || 'No description provided.'}
                                </p>
                            </div>

                            {/* Venue Information */}
                            <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-5">
                                <h3 className="text-sm font-semibold">
                                    Venue Information
                                </h3>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Venue
                                        </p>

                                        <p className="mt-1 text-sm">
                                            {selectedRequest.venue.venueName}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Venue Type
                                        </p>

                                        <p className="mt-1 text-sm">
                                            {selectedRequest.venue.venueType}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            City
                                        </p>

                                        <p className="mt-1 text-sm">
                                            {selectedRequest.venue.city}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[#766B72]">
                                            Capacity
                                        </p>

                                        <p className="mt-1 text-sm">
                                            {selectedRequest.venue.capacity.toLocaleString('en-IN')}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs text-[#766B72]">
                                            Address
                                        </p>

                                        <p className="mt-1 text-sm">
                                            {selectedRequest.venue.address}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Ticket Categories */}
                            <div>
                                <h3 className="mb-4 text-sm font-semibold">
                                    Ticket Categories
                                </h3>

                                <div className="space-y-3">
                                    {selectedRequest.ticketCategories.map((ticket) => (
                                        <div
                                            key={ticket.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                                        >
                                            <div>
                                                <p className="text-sm font-semibold">
                                                    {ticket.name}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {ticket.description || 'No description'}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-sm font-semibold">
                                                    ₹{ticket.price.toLocaleString('en-IN')}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {ticket.quantity.toLocaleString('en-IN')} tickets
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Request Status */}
                            <div className="flex flex-wrap items-center gap-3">
                                <span
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles(selectedRequest.status)}`}
                                >
                                    {selectedRequest.status}
                                </span>

                                <span className="text-xs text-[#8D8188]">
                                    Publication: {selectedRequest.publicationStatus}
                                </span>
                            </div>

                            {/* Previous Remarks */}
                            {selectedRequest.adminRemarks && (
                                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                                    <p className="text-xs font-semibold text-[#A99DA4]">
                                        Previous Admin Remarks
                                    </p>

                                    <p className="mt-2 whitespace-pre-wrap text-sm text-[#C7BBC2]">
                                        {selectedRequest.adminRemarks}
                                    </p>
                                </div>
                            )}

                            {/* Review Section */}
                            {selectedRequest.status === 'Pending' && (
                                <div className="border-t border-white/[0.07] pt-6">
                                    <h3 className="text-sm font-semibold">
                                        Review Submission
                                    </h3>

                                    <label
                                        htmlFor="admin-remarks"
                                        className="mt-4 block text-xs font-medium text-[#A99DA4]"
                                    >
                                        Admin Remarks
                                    </label>

                                    <textarea
                                        id="admin-remarks"
                                        value={adminRemarks}
                                        onChange={(event) => {
                                            setAdminRemarks(event.target.value)
                                        }}
                                        rows={4}
                                        placeholder="Enter feedback or the reason for your decision..."
                                        className="mt-2 w-full resize-y rounded-xl border border-white/[0.1] bg-[#0D0D13] p-4 text-sm text-white outline-none transition placeholder:text-[#62575E] focus:border-[#E05268]/60"
                                    />

                                    <p className="mt-2 text-xs text-[#766B72]">
                                        Remarks will be stored with the review decision.
                                    </p>

                                    {!reviewDecision ? (
                                        <div className="mt-5 flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setReviewDecision('Approved')}
                                                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                                            >
                                                Approve Request
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setReviewDecision('Rejected')}
                                                className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
                                            >
                                                Reject Request
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                                            <p className="text-sm font-semibold">
                                                Confirm {reviewDecision === 'Approved' ? 'Approval' : 'Rejection'}
                                            </p>

                                            <p className="mt-2 text-xs leading-6 text-[#998A90]">
                                                {reviewDecision === 'Approved'
                                                    ? 'You are about to approve this event submission. The vendor will see the updated decision.'
                                                    : 'You are about to reject this event submission. The vendor will see the rejection decision and your remarks.'}
                                            </p>

                                            {reviewError && (
                                                <p role="alert" className="mt-3 text-xs text-red-300">
                                                    {reviewError}
                                                </p>
                                            )}

                                            <div className="mt-4 flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => void reviewRequest()}
                                                    disabled={isReviewing}
                                                    className={`rounded-xl px-5 py-3 text-sm font-semibold text-white transition ${
                                                        reviewDecision === 'Approved'
                                                            ? 'bg-emerald-600 hover:bg-emerald-500'
                                                            : 'bg-red-600 hover:bg-red-500'
                                                    }`}
                                                >
                                                    {isReviewing ? 'Saving...' : `Confirm ${reviewDecision === 'Approved' ? 'Approval' : 'Rejection'}`}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setReviewDecision(null)}
                                                    className="rounded-xl border border-white/[0.1] px-5 py-3 text-sm font-semibold text-[#A99DA4] transition hover:bg-white/[0.05]"
                                                >
                                                    Go Back
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={closeRequest}
                                                    className="rounded-xl border border-white/[0.1] px-5 py-3 text-sm font-semibold text-[#A99DA4] transition hover:bg-white/[0.05]"
                                                >
                                                    Cancel Review
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}

export default AdminEventRequests
