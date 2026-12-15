// Customer home for the selected city: auto-rotating trending slider, live
// search, upcoming events and rows for movies, concerts and private events.
// Events are loaded from the API filtered by city.

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState } from '../../store/store'
import { fetchPublishedEvents } from '../../store/eventSlice'

import CustomerNavbar from '../../components/customer/CustomerNavbar'
import type { Event } from '../../types/customer/event'
import { ROUTES } from '../../routes/routePaths'

function formatEventDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

// Determines whether an event is scheduled for today or a future date.
function isEventUpcoming(event: Event): boolean {
    const eventDate = new Date(`${event.date}T00:00:00`)
    const today = new Date()

    today.setHours(0, 0, 0, 0)

    return eventDate >= today
}

// Individual event poster.
function EventPoster({
    event,
    onSelect,
}: {
    event: Event
    onSelect: (eventId: string) => void
}) {
    return (
        <article className="group min-w-0">
            <button
                type="button"
                onClick={() => onSelect(event.id)}
                className="w-full text-left"
                aria-label={`View details for ${event.title}`}
            >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#19151A]">
                    <img
                        src={event.image}
                        alt={event.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-80" />

                    <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-xs font-medium text-white/80">
                            {event.category}
                        </p>

                        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-white sm:text-base">
                            {event.title}
                        </h3>
                    </div>
                </div>

                <div className="mt-3 space-y-1">
                    <p className="truncate text-xs text-[#D8C8CC] sm:text-sm">
                        {event.venue}, {event.city}
                    </p>

                    <p className="text-xs font-semibold text-[#E05268] sm:text-sm">
                        From ₹{event.price}
                    </p>
                </div>
            </button>
        </article>
    )
}

// Event category section.
interface EventSectionProps {
    id: string
    title: string
    subtitle: string
    categoryEvents: Event[]
    onSelectEvent: (eventId: string) => void
}

function EventSection({
    id,
    title,
    subtitle,
    categoryEvents,
    onSelectEvent,
}: EventSectionProps) {
    if (categoryEvents.length === 0) {
        return null
    }

    return (
        <section id={id} className="scroll-mt-8 px-5 py-10 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
                <div className="mb-7">
                    <h2 className="text-2xl font-bold tracking-tight text-[#F5F0F1] sm:text-3xl">
                        {title}
                    </h2>

                    <p className="mt-2 text-sm text-[#998A90]">
                        {subtitle}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                    {categoryEvents.map((event) => (
                        <EventPoster
                            key={event.id}
                            event={event}
                            onSelect={onSelectEvent}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}

// Trending events slider.
interface TrendingSliderProps {
    trendingEvents: Event[]
    onSelectEvent: (eventId: string) => void
}

function TrendingSlider({
    trendingEvents,
    onSelectEvent,
}: TrendingSliderProps) {
    const [activeIndex, setActiveIndex] = useState(0)

    useEffect(() => {
        if (trendingEvents.length <= 1) {
            return
        }

        // Advance to the next trending event every 2 seconds, looping back.
        const intervalId = window.setInterval(() => {
            setActiveIndex((currentIndex) =>
                (currentIndex + 1) % trendingEvents.length
            )
        }, 2000)

        return () => window.clearInterval(intervalId)
    }, [trendingEvents.length])

    if (trendingEvents.length === 0) {
        return null
    }

    const activeEvent = trendingEvents[activeIndex] ?? trendingEvents[0]

    const goToPrevious = () => {
        setActiveIndex((currentIndex) =>
            (currentIndex - 1 + trendingEvents.length) % trendingEvents.length
        )
    }

    const goToNext = () => {
        setActiveIndex((currentIndex) =>
            (currentIndex + 1) % trendingEvents.length
        )
    }

    // Scrolls to the dashboard section matching the active event's category.
    const exploreCollection = () => {
        const sectionId =
            activeEvent.category === 'Movie'
                ? 'movies'
                : activeEvent.category === 'Concert'
                    ? 'concerts'
                    : 'events'

        document.getElementById(sectionId)?.scrollIntoView({
            behavior: 'smooth',
        })
    }

    return (
        <section
            aria-label="Trending events"
            className="relative min-h-[650px] overflow-hidden bg-[#0B0B10] sm:min-h-[700px] lg:min-h-[760px]"
        >
            {/* Blurred event poster background */}
            <div
                key={`background-${activeEvent.id}`}
                className="absolute inset-0 scale-110 animate-[fadeIn_0.8s_ease-in-out]"
                style={{
                    backgroundImage: `url("${activeEvent.image}")`,
                    backgroundPosition: 'center 30%',
                    backgroundSize: 'cover',
                    filter: 'blur(25px)',
                    opacity: 0.4,
                }}
            />

            {/* Background overlays */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B10]/70 via-[#0B0B10]/35 to-[#0B0B10]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B10]/95 via-[#0B0B10]/55 to-transparent" />

            <div className="relative mx-auto flex min-h-[650px] max-w-7xl items-center px-5 pb-20 pt-32 sm:min-h-[700px] sm:px-8 lg:min-h-[760px] lg:px-12">
                <div
                    key={activeEvent.id}
                    className="grid w-full items-center gap-10 animate-[fadeIn_0.7s_ease-in-out] md:grid-cols-[1fr_0.8fr] lg:gap-16"
                >
                    {/* Event information */}
                    <div className="order-2 max-w-xl md:order-1">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E05268]/40 bg-[#B4233B]/20 px-4 py-2">
                            <span className="h-2 w-2 rounded-full bg-[#E05268]" />
                            <span className="text-xs font-bold tracking-[0.18em] text-[#F0B8C1]">
                                TRENDING NOW
                            </span>
                        </div>

                        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#F0B8C1]">
                            {activeEvent.category}
                        </p>

                        <h1 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
                            {activeEvent.title}
                        </h1>

                        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#D8C8CC]">
                            <span>{formatEventDate(activeEvent.date)}</span>
                            <span className="text-white/30">•</span>
                            <span>{activeEvent.time}</span>
                        </div>

                        <p className="mt-4 text-sm text-[#D8C8CC] sm:text-base">
                            {activeEvent.venue}, {activeEvent.city}
                        </p>

                        <p className="mt-3 text-lg font-semibold text-[#F0B8C1]">
                            Tickets from ₹{activeEvent.price}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => onSelectEvent(activeEvent.id)}
                                className="rounded-full bg-[#B4233B] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#B4233B]/20 transition hover:bg-[#E05268]"
                            >
                                Explore Event
                            </button>

                            <button
                                type="button"
                                onClick={exploreCollection}
                                className="rounded-full border border-white/25 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/15"
                            >
                                View Collection
                            </button>
                        </div>
                    </div>

                    {/* Original event poster */}
                    <button
                        type="button"
                        onClick={() => onSelectEvent(activeEvent.id)}
                        aria-label={`View details for ${activeEvent.title}`}
                        className="order-1 flex justify-center md:order-2 md:justify-end"
                    >
                        <div className="relative w-52 overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/50 sm:w-64 lg:w-80">
                            <img
                                src={activeEvent.image}
                                alt={activeEvent.title}
                                className="aspect-[2/3] w-full object-cover transition duration-500 hover:scale-105"
                            />
                        </div>
                    </button>
                </div>

                {/* Slider controls */}
                {trendingEvents.length > 1 && (
                    <div className="absolute bottom-7 right-5 flex items-center gap-3 sm:right-8 lg:right-12">
                        <button
                            type="button"
                            onClick={goToPrevious}
                            aria-label="Previous trending event"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white transition hover:bg-[#B4233B]"
                        >
                            ←
                        </button>

                        <div className="flex items-center gap-2">
                            {trendingEvents.map((event, index) => (
                                <button
                                    key={event.id}
                                    type="button"
                                    onClick={() => setActiveIndex(index)}
                                    aria-label={`Show trending event ${index + 1}`}
                                    aria-current={index === activeIndex ? 'true' : undefined}
                                    className={`h-2 rounded-full transition-all ${
                                        index === activeIndex
                                            ? 'w-7 bg-[#E05268]'
                                            : 'w-2 bg-white/40 hover:bg-white/70'
                                    }`}
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={goToNext}
                            aria-label="Next trending event"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white transition hover:bg-[#B4233B]"
                        >
                            →
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}

// Customer dashboard.
function CustomerDashboard() {
    const [searchQuery, setSearchQuery] = useState('')

    const navigate = useNavigate()

    // Read the selected city directly from Redux.
    const selectedCity = useSelector(
        (state: RootState) => state.city.selectedCity
    )

    const dispatch = useDispatch<AppDispatch>()
    const { events, loading, error } = useSelector(
        (state: RootState) => state.event
    )

    // Load published events for the selected city from the backend.
    useEffect(() => {
        if (selectedCity) {
            void dispatch(fetchPublishedEvents({ city: selectedCity.name }))
        }
    }, [dispatch, selectedCity])

    // Navigate to the selected event's details page.
    const handleSelectEvent = (eventId: string) => {
        navigate(`${ROUTES.customer.events}/${eventId}`)
    }

    // Only published events belonging to the selected city are visible.
    const publishedEvents = events.filter(
        (event) =>
            event.status === 'Published' &&
            event.city.toLowerCase() === selectedCity?.name.toLowerCase()
    )

    // Live search across event details.
    const normalizedSearchQuery = searchQuery.trim().toLowerCase()

    const filteredEvents = publishedEvents.filter((event) =>
        `${event.title} ${event.category} ${event.city} ${event.venue}`
            .toLowerCase()
            .includes(normalizedSearchQuery)
    )

    // Upcoming events are calculated from their actual dates.
    const upcomingEvents = filteredEvents
        .filter(isEventUpcoming)
        .sort((first, second) =>
            first.date.localeCompare(second.date)
        )

    // Trending events belong to the selected city.
    const trendingEvents = publishedEvents
        .filter(isEventUpcoming)
        .sort((first, second) =>
            first.date.localeCompare(second.date)
        )
        .slice(0, 4)

    const movies = filteredEvents.filter(
        (event) => event.category === 'Movie'
    )

    const concerts = filteredEvents.filter(
        (event) => event.category === 'Concert'
    )

    const privateEvents = filteredEvents.filter(
        (event) => event.category === 'Private Event'
    )

    return (
        <main id="top" className="min-h-screen overflow-hidden bg-[#0B0B10]">
            <CustomerNavbar
                onSearch={setSearchQuery}
                suggestions={publishedEvents}
            />

            <TrendingSlider
                trendingEvents={trendingEvents}
                onSelectEvent={handleSelectEvent}
            />

            {/* Search results status */}
            {searchQuery.trim() && (
                <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 lg:px-12">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-lg font-semibold text-white">
                                Search Results
                            </p>

                            <p className="mt-1 text-sm text-[#998A90]">
                                {filteredEvents.length} matching events for "{searchQuery}"
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="rounded-full border border-white/15 px-4 py-2 text-xs text-[#D8C8CC] transition hover:border-[#E05268] hover:text-white"
                        >
                            Clear Search
                        </button>
                    </div>
                </div>
            )}

            {/* Upcoming Events */}
            <EventSection
                id="upcoming"
                title="Upcoming Events"
                subtitle="Don't miss what's happening next."
                categoryEvents={upcomingEvents}
                onSelectEvent={handleSelectEvent}
            />

            {/* Movies */}
            <EventSection
                id="movies"
                title="Explore Movies"
                subtitle="Find your next favourite movie."
                categoryEvents={movies}
                onSelectEvent={handleSelectEvent}
            />

            {/* Concerts */}
            <EventSection
                id="concerts"
                title="Live Concerts"
                subtitle="Experience music, energy and unforgettable performances."
                categoryEvents={concerts}
                onSelectEvent={handleSelectEvent}
            />

            {/* Private Events */}
            <EventSection
                id="events"
                title="Private Events"
                subtitle="Discover celebrations, parties and special experiences."
                categoryEvents={privateEvents}
                onSelectEvent={handleSelectEvent}
            />

            {/* No search results */}
            {searchQuery.trim() && filteredEvents.length === 0 && (
                <div className="px-5 py-20 text-center">
                    <h2 className="text-2xl font-bold text-white">
                        No events found
                    </h2>

                    <p className="mt-3 text-sm text-[#998A90]">
                        Try another event name or category in {selectedCity?.name}.
                    </p>
                </div>
            )}

            {/* No events available in selected city */}
            {!searchQuery.trim() && publishedEvents.length === 0 && (
                <div className="px-5 py-20 text-center">
                    <h2 className="text-2xl font-bold text-white">
                        {loading
                            ? 'Loading events...'
                            : error
                                ? 'Unable to load events'
                                : 'No events available yet'}
                    </h2>

                    <p className="mt-3 text-sm text-[#998A90]">
                        {error
                            ? error
                            : loading
                                ? `Fetching events in ${selectedCity?.name}.`
                                : `There are currently no published events in ${selectedCity?.name}. Please check back later.`}
                    </p>
                </div>
            )}

            {/* Footer */}
            <footer className="border-t border-white/[0.08] bg-[#100D12] px-5 py-9 sm:px-8 lg:px-12">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
                    <span className="text-lg font-extrabold tracking-[0.12em] text-[#F5F0F1]">
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </span>

                    <p className="text-center text-xs text-[#998A90]">
                        Discover. Book. Experience.
                    </p>

                    <p className="text-xs text-[#998A90]">
                        © {new Date().getFullYear()} EVENTSPACE
                    </p>
                </div>
            </footer>
        </main>
    )
}

export default CustomerDashboard
