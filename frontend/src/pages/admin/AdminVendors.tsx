// Vendor accounts: list, search/filter, details with the vendor's requests,
// and activate/suspend.

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../../store/store'
import { changeVendorStatus } from '../../store/vendorSlice'
import type { VendorProfile } from '../../types/vendor/vendor'

type VendorFilter = 'All' | 'With Requests' | 'Without Requests'

function formatDate(value: string) {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function AdminVendors() {
    const dispatch = useDispatch<AppDispatch>()
    const vendors = useSelector(
        (state: RootState) => state.vendor.profiles,
    )

    const requests = useSelector(
        (state: RootState) => state.vendor.requests,
    )

    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState<VendorFilter>('All')
    const [selectedVendor, setSelectedVendor] =
        useState<VendorProfile | null>(null)

    const filteredVendors = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        return vendors.filter((vendor) => {
            const vendorRequests = requests.filter(
                (request) => request.vendorId === vendor.id,
            )

            const matchesSearch =
                !keyword ||
                vendor.businessName.toLowerCase().includes(keyword) ||
                vendor.ownerName.toLowerCase().includes(keyword) ||
                vendor.email.toLowerCase().includes(keyword) ||
                vendor.phone.toLowerCase().includes(keyword)

            const matchesFilter =
                filter === 'All' ||
                (filter === 'With Requests' && vendorRequests.length > 0) ||
                (filter === 'Without Requests' && vendorRequests.length === 0)

            return matchesSearch && matchesFilter
        })
    }, [vendors, requests, search, filter])

    const selectedVendorRequests = selectedVendor
        ? requests.filter(
              (request) => request.vendorId === selectedVendor.id,
          )
        : []

    const pendingCount = requests.filter(
        (request) => request.status === 'Pending',
    ).length

    const approvedCount = requests.filter(
        (request) => request.status === 'Approved',
    ).length

    const rejectedCount = requests.filter(
        (request) => request.status === 'Rejected',
    ).length

    return (
        <div className="space-y-8">
            {/* Page Introduction */}
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold">
                        Registered Vendors
                    </h2>

                    <p className="mt-2 text-sm text-[#998A90]">
                        Manage vendor accounts and review their event submissions.
                    </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#121219] px-5 py-3">
                    <p className="text-xs text-[#998A90]">
                        Registered Vendors
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                        {vendors.length}
                    </p>
                </div>
            </section>

            {/* Request Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-amber-500/15 bg-amber-500/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Pending Requests
                    </p>

                    <p className="mt-3 text-3xl font-bold text-amber-400">
                        {pendingCount}
                    </p>
                </div>

                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Approved Requests
                    </p>

                    <p className="mt-3 text-3xl font-bold text-emerald-400">
                        {approvedCount}
                    </p>
                </div>

                <div className="rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-5">
                    <p className="text-sm text-[#A99DA4]">
                        Rejected Requests
                    </p>

                    <p className="mt-3 text-3xl font-bold text-red-400">
                        {rejectedCount}
                    </p>
                </div>
            </section>

            {/* Vendor Directory */}
            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121219]">
                <div className="border-b border-white/[0.07] p-5 sm:p-6">
                    <div>
                        <h2 className="font-semibold">
                            Vendor Directory
                        </h2>

                        <p className="mt-1 text-xs text-[#8D8188]">
                            {filteredVendors.length} vendors found
                        </p>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search business, owner, email or phone..."
                            aria-label="Search vendors"
                            className="min-w-0 flex-1 rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#62575E] focus:border-[#E05268]/60"
                        />

                        <select
                            value={filter}
                            onChange={(event) =>
                                setFilter(event.target.value as VendorFilter)
                            }
                            aria-label="Filter vendors"
                            className="rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-[#C7BBC2] outline-none focus:border-[#E05268]/60"
                        >
                            <option value="All">All Vendors</option>
                            <option value="With Requests">With Requests</option>
                            <option value="Without Requests">Without Requests</option>
                        </select>
                    </div>
                </div>

                {filteredVendors.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <p className="font-semibold">
                            No vendors found
                        </p>

                        <p className="mt-2 text-sm text-[#8D8188]">
                            Try changing your search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.15em] text-[#766B72]">
                                    <th className="px-6 py-4 font-semibold">
                                        Vendor
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Contact
                                    </th>

                                    <th className="px-6 py-4 font-semibold">
                                        Requests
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
                                {filteredVendors.map((vendor) => {
                                    const vendorRequests = requests.filter(
                                        (request) => request.vendorId === vendor.id,
                                    )

                                    const vendorPendingCount = vendorRequests.filter(
                                        (request) => request.status === 'Pending',
                                    ).length

                                    return (
                                        <tr
                                            key={vendor.id}
                                            className="border-b border-white/[0.04] last:border-0 transition hover:bg-white/[0.02]"
                                        >
                                            <td className="px-6 py-5">
                                                <p className="text-sm font-semibold">
                                                    {vendor.businessName}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {vendor.ownerName}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5">
                                                <p className="text-sm text-[#C7BBC2]">
                                                    {vendor.email}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {vendor.phone}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5">
                                                <p className="text-sm font-semibold">
                                                    {vendorRequests.length}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8D8188]">
                                                    {vendorPendingCount} pending
                                                </p>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-[#A99DA4]">
                                                {formatDate(vendor.registeredAt)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedVendor(vendor)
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

            {/* Vendor Details Modal */}
            {selectedVendor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedVendor(null)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="vendor-details-title"
                        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#14141C] shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between border-b border-white/[0.07] p-6">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E05268]">
                                    Vendor Profile
                                </p>

                                <h2
                                    id="vendor-details-title"
                                    className="mt-2 text-xl font-bold"
                                >
                                    {selectedVendor.businessName}
                                </h2>

                                <p className="mt-1 text-sm text-[#998A90]">
                                    {selectedVendor.ownerName} · {selectedVendor.status ?? 'Active'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => {
                                        const status =
                                            (selectedVendor.status ?? 'Active') === 'Active'
                                                ? 'Suspended'
                                                : 'Active'
                                        void dispatch(changeVendorStatus({ vendorId: selectedVendor.id, status }))
                                            .unwrap()
                                            .then(() => setSelectedVendor({ ...selectedVendor, status }))
                                            .catch(() => undefined)
                                    }}
                                    className="mt-3 rounded-lg border border-[#E05268]/30 px-3 py-1.5 text-xs font-semibold text-[#F0B8C1] hover:bg-[#E05268]/10"
                                >
                                    {(selectedVendor.status ?? 'Active') === 'Active'
                                        ? 'Suspend Vendor'
                                        : 'Activate Vendor'}
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedVendor(null)}
                                aria-label="Close vendor details"
                                className="rounded-lg px-3 py-2 text-xl text-[#998A90] hover:bg-white/[0.06] hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        <div className="space-y-7 p-6">
                            {/* Vendor Information */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Owner Name
                                    </p>

                                    <p className="mt-1 text-sm font-medium">
                                        {selectedVendor.ownerName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Business Name
                                    </p>

                                    <p className="mt-1 text-sm font-medium">
                                        {selectedVendor.businessName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Email
                                    </p>

                                    <p className="mt-1 break-all text-sm">
                                        {selectedVendor.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Phone
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {selectedVendor.phone}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Registration Date
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {formatDate(selectedVendor.registeredAt)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-[#766B72]">
                                        Vendor ID
                                    </p>

                                    <p className="mt-1 break-all text-sm">
                                        {selectedVendor.id}
                                    </p>
                                </div>
                            </div>

                            {/* Business Description */}
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#766B72]">
                                    Business Description
                                </p>

                                <p className="mt-2 text-sm leading-7 text-[#C7BBC2]">
                                    {selectedVendor.businessDescription ||
                                        'No business description provided.'}
                                </p>
                            </div>

                            {/* Request History */}
                            <div className="border-t border-white/[0.07] pt-6">
                                <h3 className="font-semibold">
                                    Event Request History
                                </h3>

                                <p className="mt-1 text-xs text-[#8D8188]">
                                    All submissions from this vendor
                                </p>

                                {selectedVendorRequests.length === 0 ? (
                                    <p className="mt-5 rounded-xl border border-white/[0.07] p-5 text-sm text-[#8D8188]">
                                        This vendor has not submitted any event requests.
                                    </p>
                                ) : (
                                    <div className="mt-4 space-y-3">
                                        {selectedVendorRequests.map((request) => (
                                            <div
                                                key={request.id}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                                            >
                                                <div>
                                                    <p className="text-sm font-semibold">
                                                        {request.title}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#8D8188]">
                                                        {request.category} ·{' '}
                                                        {formatDate(request.submittedAt)}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[#766B72]">
                                                        Publication: {request.publicationStatus}
                                                    </p>
                                                </div>

                                                <span
                                                    className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${
                                                        request.status === 'Approved'
                                                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                                                            : request.status === 'Rejected'
                                                              ? 'border-red-500/20 bg-red-500/10 text-red-400'
                                                              : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                                                    }`}
                                                >
                                                    {request.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <Link
                                    to="/admin/requests"
                                    onClick={() => setSelectedVendor(null)}
                                    className="mt-5 inline-block text-xs font-semibold text-[#FF7185] hover:text-white"
                                >
                                    Open Event Requests →
                                </Link>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}

export default AdminVendors
