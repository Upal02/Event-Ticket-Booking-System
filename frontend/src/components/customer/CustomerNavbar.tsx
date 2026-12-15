// Customer dashboard navigation bar with in-page section links and a search
// box. Search runs as the user types (onSearch) and shows up to five matching
// event suggestions.

import { useState, type FormEvent } from 'react'

import CustomerProfileButton from './CustomerProfileButton'

interface SearchSuggestion {
    id: string
    title: string
    category: string
    city: string
    image: string
}

interface CustomerNavbarProps {
    onSearch: (query: string) => void
    suggestions: SearchSuggestion[]
}

function CustomerNavbar({ onSearch, suggestions }: CustomerNavbarProps) {
    const [searchQuery, setSearchQuery] = useState('')
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isSearchFocused, setIsSearchFocused] = useState(false)

    const navigationLinks = [
        { label: 'Explore', href: '#top' },
        { label: 'Movies', href: '#movies' },
        { label: 'Concerts', href: '#concerts' },
        { label: 'Events', href: '#events' },
    ]

    const handleSearchChange = (value: string) => {
        setSearchQuery(value)
        onSearch(value)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSearch(searchQuery.trim())
        setIsSearchFocused(false)
    }

    const selectSuggestion = (title: string) => {
        setSearchQuery(title)
        onSearch(title)
        setIsSearchFocused(false)
    }

    // Matches against title, category and city together.
    const matchingSuggestions = suggestions
        .filter((event) =>
            `${event.title} ${event.category} ${event.city}`
                .toLowerCase()
                .includes(searchQuery.trim().toLowerCase())
        )
        .slice(0, 5)

    const searchForm = (
        <form
            onSubmit={handleSubmit}
            role="search"
            className="relative w-full lg:w-64 xl:w-72"
        >
            <div className="flex items-center overflow-hidden rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-xl transition focus-within:border-[#E05268]/70">
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => handleSearchChange(event.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    // Delay hiding so a click on a suggestion is registered first.
                    onBlur={() => {
                        window.setTimeout(() => setIsSearchFocused(false), 150)
                    }}
                    placeholder="Search movies, events..."
                    aria-label="Search events"
                    aria-autocomplete="list"
                    className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-white/50"
                />

                <button
                    type="submit"
                    aria-label="Search"
                    className="px-4 py-3 text-[#F0B8C1] transition hover:text-white"
                >
                    ⌕
                </button>
            </div>

            {isSearchFocused && searchQuery.trim() && (
                <div className="absolute left-0 right-0 top-full z-[60] mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#19151A]/98 shadow-2xl backdrop-blur-xl">
                    {matchingSuggestions.length > 0 ? (
                        <div className="p-2">
                            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#998A90]">
                                Suggested Events
                            </p>

                            {matchingSuggestions.map((event) => (
                                <button
                                    key={event.id}
                                    type="button"
                                    onMouseDown={() => selectSuggestion(event.title)}
                                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.07]"
                                >
                                    <img
                                        src={event.image}
                                        alt=""
                                        className="h-12 w-9 rounded-md object-cover"
                                    />

                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-white">
                                            {event.title}
                                        </span>
                                        <span className="mt-1 block text-xs text-[#998A90]">
                                            {event.category} · {event.city}
                                        </span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="px-4 py-5 text-center text-sm text-[#998A90]">
                            No matching events found.
                        </p>
                    )}
                </div>
            )}
        </form>
    )

    return (
        <header className="absolute inset-x-0 top-0 z-50 px-4 pt-5 sm:px-6 lg:px-10">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border border-white/15 bg-[#0B0B10]/35 px-4 py-3 shadow-lg backdrop-blur-xl sm:px-5">
                <a href="#top" aria-label="EVENTSPACE Home" className="shrink-0">
                    <span className="text-lg font-extrabold tracking-[0.1em] text-[#F5F0F1] sm:text-2xl">
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </span>
                </a>

                <nav
                    aria-label="Main navigation"
                    className="hidden items-center gap-6 lg:flex xl:gap-8"
                >
                    {navigationLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className="text-sm font-medium text-[#F5F0F1]/85 transition-colors hover:text-[#E05268]"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden lg:block">
                    {searchForm}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <CustomerProfileButton />

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((previous) => !previous)}
                        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={isMenuOpen}
                        className="rounded-full p-2 text-xl text-white transition hover:bg-white/10 lg:hidden"
                    >
                        {isMenuOpen ? '×' : '☰'}
                    </button>
                </div>
            </div>

            {isMenuOpen && (
                <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/10 bg-[#19151A]/95 p-5 shadow-xl backdrop-blur-xl lg:hidden">
                    <nav
                        aria-label="Mobile navigation"
                        className="mb-4 flex flex-col gap-1"
                    >
                        {navigationLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                onClick={() => setIsMenuOpen(false)}
                                className="rounded-xl px-4 py-3 text-sm font-medium text-[#F5F0F1] transition hover:bg-white/[0.06] hover:text-[#E05268]"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    {searchForm}
                </div>
            )}
        </header>
    )
}

export default CustomerNavbar
