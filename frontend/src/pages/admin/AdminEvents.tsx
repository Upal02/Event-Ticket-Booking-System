// Event management for admins. Combines two sources into one table:
//   - Admin events: created directly here (create, edit, status, delete).
//   - Vendor events: built from approved vendor requests; they can only be
//     published/unpublished, not edited or deleted here.

import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../../store/store'
import {
    changeEventStatus,
    createEvent,
    publishVendorEvent,
    removeEvent,
    saveEvent,
} from '../../store/eventSlice'

import type {
    Event,
    EventCategory,
    EventStatus,
} from '../../types/customer/event'

type EventSource = 'Admin' | 'Vendor'

interface ManagedEvent extends Event {
    source: EventSource
    vendorName?: string
}

type EventFormValues = Omit<Event, 'id'>

const DEFAULT_FORM: EventFormValues = {
    title: '',
    category: 'Concert',
    image: '',
    date: '',
    time: '',
    venue: '',
    city: '',
    price: 0,
    status: 'Draft',
}

const CATEGORIES: EventCategory[] = [
    'Movie',
    'Concert',
    'Private Event',
]

const STATUSES: EventStatus[] = [
    'Published',
    'Draft',
    'Cancelled',
]

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
})

function formatDate(date: string): string {
    if (!date) return '—'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

// Converts "6:30 PM" style times to the "18:30" format used by <input type="time">.
function toTimeInputValue(time: string): string {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim())
    if (!match) return time

    let hours = Number(match[1]) % 12
    if (match[3].toUpperCase() === 'PM') hours += 12

    return `${String(hours).padStart(2, '0')}:${match[2]}`
}

function getStatusStyle(status: EventStatus): string {
    switch (status) {
        case 'Published':
            return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
        case 'Cancelled':
            return 'bg-red-500/10 text-red-400 border-red-500/20'
        default:
            return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    }
}

function AdminEvents() {
    const dispatch = useDispatch<AppDispatch>()

    const events = useSelector((state: RootState) => state.event.events)
    const requests = useSelector((state: RootState) => state.vendor.requests)
    const profiles = useSelector((state: RootState) => state.vendor.profiles)

    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('All')
    const [statusFilter, setStatusFilter] = useState('All')
    const [sourceFilter, setSourceFilter] = useState('All')

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [actionError, setActionError] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const [editingEvent, setEditingEvent] = useState<Event | null>(null)
    const [formValues, setFormValues] =
        useState<EventFormValues>(DEFAULT_FORM)

    // Events whose ID matches an approved request are vendor events and are
    // shown from the request data instead, to avoid listing them twice.
    const managedEvents = useMemo<ManagedEvent[]>(() => {
        const approvedRequests = requests.filter(
            (request) => request.status === 'Approved',
        )

        const vendorRequestIds = new Set(
            approvedRequests.map((request) => request.id),
        )

        const adminEvents: ManagedEvent[] = events
            .filter((event) => !vendorRequestIds.has(event.id))
            .map((event) => ({
                ...event,
                source: 'Admin',
            }))

        const vendorEvents: ManagedEvent[] = approvedRequests.map(
            (request) => {
                const vendor = profiles.find(
                    (profile) => profile.id === request.vendorId,
                )

                return {
                    id: request.id,
                    title: request.title,
                    category: request.category,
                    image: request.image,
                    date: request.date,
                    time: request.startTime,
                    venue: request.venue.venueName,
                    city: request.venue.city,
                    price: Math.min(
                        ...request.ticketCategories.map(
                            (ticket) => ticket.price,
                        ),
                        0,
                    ) || request.ticketCategories[0]?.price || 0,
                    status:
                        request.publicationStatus === 'Published'
                            ? 'Published'
                            : 'Draft',
                    source: 'Vendor',
                    vendorName: vendor?.businessName ?? 'Unknown vendor',
                }
            },
        )

        return [...adminEvents, ...vendorEvents]
    }, [events, requests, profiles])

    const filteredEvents = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase()

        return managedEvents.filter((event) => {
            const matchesSearch =
                !normalizedSearch ||
                event.title.toLowerCase().includes(normalizedSearch) ||
                event.venue.toLowerCase().includes(normalizedSearch) ||
                event.city.toLowerCase().includes(normalizedSearch)

            const matchesCategory =
                categoryFilter === 'All' ||
                event.category === categoryFilter

            const matchesStatus =
                statusFilter === 'All' ||
                event.status === statusFilter

            const matchesSource =
                sourceFilter === 'All' ||
                event.source === sourceFilter

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStatus &&
                matchesSource
            )
        })
    }, [
        managedEvents,
        search,
        categoryFilter,
        statusFilter,
        sourceFilter,
    ])

    const statistics = useMemo(() => ({
        total: managedEvents.length,
        published: managedEvents.filter(
            (event) => event.status === 'Published',
        ).length,
        drafts: managedEvents.filter(
            (event) => event.status === 'Draft',
        ).length,
        cancelled: managedEvents.filter(
            (event) => event.status === 'Cancelled',
        ).length,
    }), [managedEvents])

    function openCreateModal() {
        setEditingEvent(null)
        setFormValues(DEFAULT_FORM)
        setIsModalOpen(true)
    }

    function openEditModal(event: Event) {
        setEditingEvent(event)

        setFormValues({
            title: event.title,
            category: event.category,
            image: event.image,
            date: event.date,
            time: toTimeInputValue(event.time),
            venue: event.venue,
            city: event.city,
            price: event.price,
            status: event.status,
        })

        setIsModalOpen(true)
    }

    function closeModal() {
        setIsModalOpen(false)
        setEditingEvent(null)
        setFormValues(DEFAULT_FORM)
    }

    // All changes are saved through the admin events API.
    // Runs a thunk and turns a rejection into an on-screen error message.
    // Returns whether it succeeded.
    async function runAction(action: () => Promise<unknown>) {
        setActionError('')
        try {
            await action()
            return true
        } catch (error) {
            setActionError(
                typeof error === 'string' ? error : 'The request failed. Please try again.',
            )
            return false
        }
    }

    async function handleFormSubmit(
        formEvent: React.FormEvent<HTMLFormElement>,
    ) {
        formEvent.preventDefault()

        const input = { ...formValues, price: Number(formValues.price) }
        setIsSaving(true)

        const saved = await runAction(() =>
            editingEvent
                ? dispatch(saveEvent({ eventId: editingEvent.id, input })).unwrap()
                : dispatch(createEvent(input)).unwrap(),
        )

        setIsSaving(false)
        if (saved) closeModal()
    }

    function handlePublicationToggle(event: ManagedEvent) {
        const shouldPublish = event.status !== 'Published'

        if (event.source === 'Vendor') {
            // Publishing an approved request creates/updates its event.
            void runAction(() =>
                dispatch(publishVendorEvent({
                    requestId: event.id,
                    publicationStatus: shouldPublish ? 'Published' : 'Unpublished',
                })).unwrap(),
            )
            return
        }

        void runAction(() =>
            dispatch(changeEventStatus({
                eventId: event.id,
                status: shouldPublish ? 'Published' : 'Draft',
            })).unwrap(),
        )
    }

    function handleStatusChange(
        eventId: string,
        status: EventStatus,
    ) {
        void runAction(() =>
            dispatch(changeEventStatus({ eventId, status })).unwrap(),
        )
    }

    function handleDelete(event: ManagedEvent) {
        if (event.source === 'Vendor') return

        const confirmed = window.confirm(
            `Are you sure you want to delete "${event.title}"? Events with bookings are cancelled instead.`,
        )

        if (confirmed) {
            void runAction(() => dispatch(removeEvent(event.id)).unwrap())
        }
    }

    const inputClass =
        'w-full rounded-xl border border-white/[0.09] bg-[#0D0D13] px-4 py-3 text-sm text-[#F5F0F1] outline-none transition focus:border-[#E05268]'

    return (
        <div className="space-y-6 pb-10">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-[#8D8188]">
                        Manage your platform's event catalogue.
                    </p>
                    <p className="mt-1 text-xs text-[#71666D]">
                        Admin events and approved vendor events are shown together.
                    </p>
                    {actionError && (
                        <p role="alert" className="mt-2 text-xs text-red-300">
                            {actionError}
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="rounded-xl bg-[#E05268] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#F06479]"
                >
                    + Create Event
                </button>
            </section>

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                    { label: 'Total Events', value: statistics.total },
                    { label: 'Published', value: statistics.published },
                    { label: 'Drafts', value: statistics.drafts },
                    { label: 'Cancelled', value: statistics.cancelled },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-white/[0.07] bg-[#121219] p-5"
                    >
                        <p className="text-sm text-[#8D8188]">
                            {item.label}
                        </p>
                        <p className="mt-3 text-2xl font-semibold text-[#F5F0F1]">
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
                        placeholder="Search events, venues or cities..."
                        className={`${inputClass} flex-1`}
                    />

                    <select
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.target.value)}
                        className={inputClass}
                    >
                        <option value="All">All categories</option>
                        {CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        className={inputClass}
                    >
                        <option value="All">All statuses</option>
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sourceFilter}
                        onChange={(event) => setSourceFilter(event.target.value)}
                        className={inputClass}
                    >
                        <option value="All">All sources</option>
                        <option value="Admin">Admin events</option>
                        <option value="Vendor">Vendor events</option>
                    </select>
                </div>

                <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#F5F0F1]">
                        Event Catalogue
                    </h2>
                    <span className="text-xs text-[#8D8188]">
                        {filteredEvents.length} results
                    </span>
                </div>

                {filteredEvents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 py-14 text-center">
                        <p className="text-sm font-medium text-[#D8CDD2]">
                            No events found
                        </p>
                        <p className="mt-2 text-xs text-[#8D8188]">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.07] text-xs text-[#8D8188]">
                                    <th className="px-3 py-4 font-medium">Event</th>
                                    <th className="px-3 py-4 font-medium">Date</th>
                                    <th className="px-3 py-4 font-medium">Category</th>
                                    <th className="px-3 py-4 font-medium">Source</th>
                                    <th className="px-3 py-4 font-medium">Price</th>
                                    <th className="px-3 py-4 font-medium">Status</th>
                                    <th className="px-3 py-4 text-right font-medium">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEvents.map((event) => (
                                    <tr
                                        key={event.id}
                                        className="border-b border-white/[0.05] last:border-0"
                                    >
                                        <td className="px-3 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={event.image}
                                                    alt=""
                                                    className="h-12 w-12 rounded-lg object-cover"
                                                />
                                                <div>
                                                    <p className="max-w-[230px] truncate text-sm font-medium text-[#F5F0F1]">
                                                        {event.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#8D8188]">
                                                        {event.venue}, {event.city}
                                                    </p>
                                                    {event.vendorName && (
                                                        <p className="mt-1 text-xs text-[#E05268]">
                                                            {event.vendorName}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {formatDate(event.date)}
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {event.category}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-xs text-[#C9BEC4]">
                                                {event.source}
                                            </span>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-[#C9BEC4]">
                                            {currencyFormatter.format(event.price)}
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className={`rounded-full border px-2.5 py-1 text-xs ${getStatusStyle(event.status)}`}>
                                                {event.status}
                                            </span>
                                        </td>

                                        <td className="px-3 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                {event.source === 'Admin' ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(event)}
                                                            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#D8CDD2] hover:bg-white/[0.05]"
                                                        >
                                                            Edit
                                                        </button>

                                                        <select
                                                            aria-label={`Change status for ${event.title}`}
                                                            value={event.status}
                                                            onChange={(e) => handleStatusChange(
                                                                event.id,
                                                                e.target.value as EventStatus,
                                                            )}
                                                            className="max-w-[115px] rounded-lg border border-white/10 bg-[#0D0D13] px-2 py-2 text-xs text-[#D8CDD2]"
                                                        >
                                                            {STATUSES.map((status) => (
                                                                <option key={status} value={status}>
                                                                    {status}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(event)}
                                                            className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => handlePublicationToggle(event)}
                                                        className="rounded-lg border border-[#E05268]/30 px-3 py-2 text-xs text-[#FF8294] transition hover:bg-[#E05268]/10"
                                                    >
                                                        {event.status === 'Published'
                                                            ? 'Unpublish'
                                                            : 'Publish'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#15151D] p-5 shadow-2xl sm:p-7">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-semibold text-[#F5F0F1]">
                                    {editingEvent ? 'Edit Event' : 'Create Event'}
                                </h2>
                                <p className="mt-1 text-xs text-[#8D8188]">
                                    Manage an admin-created event.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Close modal"
                                className="rounded-lg px-3 py-2 text-xl text-[#8D8188] hover:bg-white/5 hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={(formEvent) => void handleFormSubmit(formEvent)} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-2 sm:col-span-2">
                                    <span className="text-xs text-[#C9BEC4]">Event title</span>
                                    <input
                                        required
                                        maxLength={120}
                                        value={formValues.title}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            title: e.target.value,
                                        })}
                                        className={inputClass}
                                        placeholder="Enter event title"
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Category</span>
                                    <select
                                        value={formValues.category}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            category: e.target.value as EventCategory,
                                        })}
                                        className={inputClass}
                                    >
                                        {CATEGORIES.map((category) => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Status</span>
                                    <select
                                        value={formValues.status}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            status: e.target.value as EventStatus,
                                        })}
                                        className={inputClass}
                                    >
                                        {STATUSES.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Event date</span>
                                    <input
                                        required
                                        type="date"
                                        value={formValues.date}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            date: e.target.value,
                                        })}
                                        className={inputClass}
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Event time</span>
                                    <input
                                        required
                                        type="time"
                                        value={formValues.time}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            time: e.target.value,
                                        })}
                                        className={inputClass}
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Venue</span>
                                    <input
                                        required
                                        value={formValues.venue}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            venue: e.target.value,
                                        })}
                                        className={inputClass}
                                        placeholder="Venue name"
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">City</span>
                                    <input
                                        required
                                        value={formValues.city}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            city: e.target.value,
                                        })}
                                        className={inputClass}
                                        placeholder="City"
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="text-xs text-[#C9BEC4]">Starting price (INR)</span>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        value={formValues.price}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            price: Number(e.target.value),
                                        })}
                                        className={inputClass}
                                    />
                                </label>

                                <label className="space-y-2 sm:col-span-2">
                                    <span className="text-xs text-[#C9BEC4]">Poster image URL or asset path</span>
                                    <input
                                        required
                                        value={formValues.image}
                                        onChange={(e) => setFormValues({
                                            ...formValues,
                                            image: e.target.value,
                                        })}
                                        className={inputClass}
                                        placeholder="/images/event-poster.jpg"
                                    />
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 border-t border-white/[0.07] pt-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-white/10 px-5 py-3 text-sm text-[#C9BEC4] hover:bg-white/5"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="rounded-xl bg-[#E05268] px-5 py-3 text-sm font-semibold text-white hover:bg-[#F06479] disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : editingEvent ? 'Save Changes' : 'Create Event'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminEvents
