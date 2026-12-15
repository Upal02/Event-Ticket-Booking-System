// Form for submitting a new event request. All checks here mirror the
// backend's rules so vendors get immediate feedback; the backend validates
// again on submit.

import { useState, type FormEvent } from 'react'

import { useSelector } from 'react-redux'
import type { RootState } from '../../store/store'

import type { EventCategory } from '../../types/customer/event'
import type {
    VendorEventRequestFormData,
    VendorTicketCategory,
    VenueType,
} from '../../types/vendor/vendor'

import VendorImageUpload from './VendorImageUpload'
import VendorTicketCategories from './VendorTicketCategories'

interface VendorRequestFormProps {
    onSubmit: (
        formData: VendorEventRequestFormData,
        imageFile: File,
    ) => void
    onCancel?: () => void
    isSubmitting?: boolean
}

const eventCategories: EventCategory[] = [
    'Movie',
    'Concert',
    'Private Event',
]

const venueTypes: VenueType[] = [
    'Stadium',
    'Arena',
    'Auditorium',
    'Convention Centre',
    'Open Air',
    'Theatre',
    'Other',
]

const initialTicketCategories: VendorTicketCategory[] = []

function VendorRequestForm({
    onSubmit,
    onCancel,
    isSubmitting = false,
}: VendorRequestFormProps) {
    const cities = useSelector((state: RootState) => state.city.cities)
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState<EventCategory>('Concert')
    const [description, setDescription] = useState('')

    const [city, setCity] = useState('')
    const [venueName, setVenueName] = useState('')
    const [venueType, setVenueType] = useState<VenueType>('Auditorium')
    const [venueAddress, setVenueAddress] = useState('')
    const [capacity, setCapacity] = useState('')

    const [date, setDate] = useState('')
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')

    const [ticketCategories, setTicketCategories] = useState<
        VendorTicketCategory[]
    >(initialTicketCategories)

    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState('')
    const [error, setError] = useState('')

    const handleImageChange = (
        file: File | null,
        previewUrl: string,
    ) => {
        setImageFile(file)
        setImagePreview(previewUrl)
        setError('')
    }

    // Validates the form, then hands normalized data and the poster file to
    // the parent. `image` is only the local preview URL here; the parent
    // (VendorDashboard) converts the file to a data URL before sending it.
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError('')

        if (!imageFile) {
            setError('Please upload an event poster.')
            return
        }

        if (!city) {
            setError('Please select an event city.')
            return
        }

        if (!capacity || Number(capacity) < 1) {
            setError('Venue capacity must be at least 1.')
            return
        }

        if (!date || !startTime || !endTime) {
            setError('Please provide the event date and timings.')
            return
        }

        if (endTime <= startTime) {
            setError('Event end time must be later than start time.')
            return
        }

        if (ticketCategories.length === 0) {
            setError('Please add at least one ticket category.')
            return
        }

        const hasInvalidCategory = ticketCategories.some(
            (ticket) =>
                !ticket.name.trim() ||
                !Number.isFinite(ticket.price) ||
                ticket.price < 0 ||
                !Number.isInteger(ticket.quantity) ||
                ticket.quantity < 1,
        )

        if (hasInvalidCategory) {
            setError(
                'Please provide valid names, prices and quantities for all ticket categories.',
            )
            return
        }

        // Names must be unique ignoring case, matching the backend rule.
        const normalizedNames = ticketCategories.map(
            (ticket) => ticket.name.trim().toLowerCase(),
        )

        if (new Set(normalizedNames).size !== normalizedNames.length) {
            setError('Ticket category names must be unique.')
            return
        }

        const formData: VendorEventRequestFormData = {
            title: title.trim(),
            category,
            description: description.trim(),
            image: imagePreview,
            imageFileName: imageFile.name,
            date,
            startTime,
            endTime,
            venue: {
                venueName: venueName.trim(),
                venueType,
                city,
                address: venueAddress.trim(),
                capacity: Number(capacity),
            },
            ticketCategories: ticketCategories.map((ticket) => ({
                ...ticket,
                name: ticket.name.trim(),
                description: ticket.description?.trim(),
            })),
        }

        onSubmit(formData, imageFile)
    }

    const inputClass = `
        w-full rounded-xl border border-[#33252B]
        bg-[#0B0B10] px-4 py-3
        text-sm text-[#F5F0F1]
        outline-none transition
        placeholder:text-[#665960]
        focus:border-[#B4233B]
        disabled:cursor-not-allowed disabled:opacity-50
    `

    const labelClass = 'mb-2 block text-sm font-medium text-[#D8C8CC]'

    const sectionClass = `
        space-y-5 rounded-2xl
        border border-[#33252B]
        bg-[#19151A] p-5 sm:p-6
    `

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Event information */}
            <section className={sectionClass}>
                <div>
                    <h2 className="text-lg font-semibold text-[#F5F0F1]">
                        Event Information
                    </h2>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Provide the basic details of your event.
                    </p>
                </div>

                <div>
                    <label htmlFor="event-title" className={labelClass}>
                        Event Title *
                    </label>

                    <input
                        id="event-title"
                        type="text"
                        required
                        maxLength={120}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Enter your event title"
                        className={inputClass}
                        disabled={isSubmitting}
                    />
                </div>

                <div>
                    <label htmlFor="event-category" className={labelClass}>
                        Event Category *
                    </label>

                    <select
                        id="event-category"
                        value={category}
                        onChange={(event) =>
                            setCategory(event.target.value as EventCategory)
                        }
                        className={inputClass}
                        disabled={isSubmitting}
                    >
                        {eventCategories.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="event-description" className={labelClass}>
                        Event Description *
                    </label>

                    <textarea
                        id="event-description"
                        required
                        rows={5}
                        maxLength={2000}
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                        placeholder="Describe your event, its highlights and what attendees can expect..."
                        className={`${inputClass} resize-y`}
                        disabled={isSubmitting}
                    />

                    <p className="mt-1 text-right text-xs text-[#998A90]">
                        {description.length}/2000 characters
                    </p>
                </div>
            </section>

            {/* Event poster */}
            <section className={sectionClass}>
                <div>
                    <h2 className="text-lg font-semibold text-[#F5F0F1]">
                        Event Poster
                    </h2>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Upload an attractive poster representing your event.
                    </p>
                </div>

                <VendorImageUpload
                    onImageChange={handleImageChange}
                    initialPreview={imagePreview}
                />
            </section>

            {/* Venue information */}
            <section className={sectionClass}>
                <div>
                    <h2 className="text-lg font-semibold text-[#F5F0F1]">
                        Venue Information
                    </h2>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Tell attendees where your event will take place.
                    </p>
                </div>

                <div>
                    <label htmlFor="event-city" className={labelClass}>
                        Event City *
                    </label>

                    <select
                        id="event-city"
                        required
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        className={inputClass}
                        disabled={isSubmitting}
                    >
                        <option value="">Select a city</option>

                        {cities.map((item) => (
                            <option key={item.id} value={item.name}>
                                {item.name}, {item.state}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                        <label htmlFor="venue-name" className={labelClass}>
                            Venue Name *
                        </label>

                        <input
                            id="venue-name"
                            type="text"
                            required
                            maxLength={120}
                            value={venueName}
                            onChange={(event) =>
                                setVenueName(event.target.value)
                            }
                            placeholder="e.g. Bangalore Palace"
                            className={inputClass}
                            disabled={isSubmitting}
                        />
                    </div>

                    <div>
                        <label htmlFor="venue-type" className={labelClass}>
                            Venue Type *
                        </label>

                        <select
                            id="venue-type"
                            value={venueType}
                            onChange={(event) =>
                                setVenueType(event.target.value as VenueType)
                            }
                            className={inputClass}
                            disabled={isSubmitting}
                        >
                            {venueTypes.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="venue-address" className={labelClass}>
                        Venue Address *
                    </label>

                    <textarea
                        id="venue-address"
                        required
                        rows={3}
                        maxLength={300}
                        value={venueAddress}
                        onChange={(event) =>
                            setVenueAddress(event.target.value)
                        }
                        placeholder="Enter the complete venue address"
                        className={`${inputClass} resize-y`}
                        disabled={isSubmitting}
                    />
                </div>

                <div>
                    <label htmlFor="venue-capacity" className={labelClass}>
                        Total Venue Capacity *
                    </label>

                    <input
                        id="venue-capacity"
                        type="number"
                        required
                        min="1"
                        step="1"
                        value={capacity}
                        onChange={(event) => setCapacity(event.target.value)}
                        placeholder="e.g. 5000"
                        className={inputClass}
                        disabled={isSubmitting}
                    />

                    <p className="mt-1 text-xs text-[#998A90]">
                        The combined ticket quantities should not exceed the venue capacity.
                    </p>
                </div>
            </section>

            {/* Event schedule */}
            <section className={sectionClass}>
                <div>
                    <h2 className="text-lg font-semibold text-[#F5F0F1]">
                        Event Schedule
                    </h2>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Set the date and timings of your event.
                    </p>
                </div>

                <div>
                    <label htmlFor="event-date" className={labelClass}>
                        Event Date *
                    </label>

                    <input
                        id="event-date"
                        type="date"
                        required
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className={inputClass}
                        disabled={isSubmitting}
                    />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="event-start" className={labelClass}>
                            Start Time *
                        </label>

                        <input
                            id="event-start"
                            type="time"
                            required
                            value={startTime}
                            onChange={(event) =>
                                setStartTime(event.target.value)
                            }
                            className={inputClass}
                            disabled={isSubmitting}
                        />
                    </div>

                    <div>
                        <label htmlFor="event-end" className={labelClass}>
                            End Time *
                        </label>

                        <input
                            id="event-end"
                            type="time"
                            required
                            value={endTime}
                            onChange={(event) =>
                                setEndTime(event.target.value)
                            }
                            className={inputClass}
                            disabled={isSubmitting}
                        />
                    </div>
                </div>
            </section>

            {/* Ticket categories */}
            <section className={sectionClass}>
                <VendorTicketCategories
                    categories={ticketCategories}
                    onChange={setTicketCategories}
                />
            </section>

            {/* Validation error */}
            {error && (
                <div
                    role="alert"
                    className="
                        rounded-xl border border-red-500/20
                        bg-red-500/10 px-4 py-3
                        text-sm text-red-400
                    "
                >
                    {error}
                </div>
            )}

            {/* Form actions */}
            <div className="
                flex flex-col-reverse gap-3
                border-t border-[#33252B] pt-6
                sm:flex-row sm:justify-end
            ">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="
                            rounded-xl border border-[#33252B]
                            px-6 py-3 text-sm font-medium
                            text-[#D8C8CC]
                            transition hover:bg-[#241B21]
                            disabled:cursor-not-allowed disabled:opacity-50
                        "
                    >
                        Cancel
                    </button>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="
                        rounded-xl bg-[#B4233B]
                        px-7 py-3 text-sm font-semibold text-white
                        shadow-[0_0_20px_rgba(180,35,59,0.15)]
                        transition hover:bg-[#E05268]
                        disabled:cursor-not-allowed disabled:opacity-50
                    "
                >
                    {isSubmitting
                        ? 'Submitting Request...'
                        : 'Submit Event Request'}
                </button>
            </div>
        </form>
    )
}

export default VendorRequestForm
