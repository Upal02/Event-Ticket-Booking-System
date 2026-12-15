// First screen after customer login: pick a city (searchable by name, state
// or alias). The choice is stored in Redux and the dashboard then shows
// events for that city.

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store/store'
import { fetchCities, selectCity } from '../../store/citySlice'
import { ROUTES } from '../../routes/routePaths'

import type { City } from '../../types/customer/city'

import CityCard from '../../components/customer/CityCard'
import CustomerProfileButton from '../../components/customer/CustomerProfileButton'

function CitySelection() {
    const [searchQuery, setSearchQuery] = useState('')

    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()
    const { cities, loading, error } = useSelector(
        (state: RootState) => state.city
    )

    useEffect(() => {
        if (cities.length === 0) {
            void dispatch(fetchCities())
        }
    }, [dispatch, cities.length])

    const filteredCities = useMemo(() => {
        const query = searchQuery.trim().toLowerCase()

        if (!query) return cities

        return cities.filter((city) =>
            [city.name, city.state, ...city.aliases].some(
                (value) => value.toLowerCase().includes(query)
            )
        )
    }, [searchQuery, cities])

    const handleCitySelect = (city: City) => {
        dispatch(selectCity(city))
        navigate(ROUTES.customer.dashboard)
    }

    return (
        <main className="relative min-h-dvh overflow-hidden bg-[#0B0B10] px-5 py-10 text-[#F5F0F1] sm:px-8 lg:px-12">
            {/* Background glow */}
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#B4233B]/10 blur-[130px]" />

            <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#B4233B]/10 blur-[130px]" />

            <div className="relative mx-auto max-w-5xl">
                {/* Brand and customer profile */}
                <header className="mb-16 flex items-center justify-between gap-3">
                    <a
                        href="/"
                        className="shrink-0 text-xl font-extrabold tracking-[0.12em] sm:text-2xl"
                    >
                        EVENT<span className="text-[#E05268]">SPACE</span>
                    </a>

                    <CustomerProfileButton />
                </header>

                {/* Heading */}
                <section className="mb-10 text-center">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
                        <span className="h-2 w-2 rounded-full bg-[#E05268]" />

                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F0B8C1]">
                            Your City, Your Experiences
                        </span>
                    </div>

                    <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                        Where are you
                        <span className="text-[#E05268]"> headed?</span>
                    </h1>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#998A90] sm:text-base">
                        Select your city and discover movies, concerts,
                        celebrations and unforgettable experiences
                        happening around you.
                    </p>
                </section>

                {/* Search */}
                <section className="mx-auto mb-12 max-w-2xl">
                    <label
                        htmlFor="city-search"
                        className="mb-3 block text-sm font-medium text-[#D8C8CC]"
                    >
                        Find your city
                    </label>

                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#19151A]/80 px-5 py-4 shadow-xl shadow-black/20 backdrop-blur-xl transition focus-within:border-[#B4233B] focus-within:ring-2 focus-within:ring-[#B4233B]/20">
                        <span className="text-xl text-[#E05268]">
                            ⌕
                        </span>

                        <input
                            id="city-search"
                            type="search"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Search Mumbai, Bengaluru, Delhi..."
                            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#998A90]"
                        />

                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="text-xs font-semibold text-[#E05268] hover:text-[#F0B8C1]"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </section>

                {/* City list heading */}
                <section>
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold sm:text-2xl">
                                Popular Metropolitan Cities
                            </h2>

                            <p className="mt-2 text-sm text-[#998A90]">
                                Choose from our currently supported cities.
                            </p>
                        </div>

                        <span className="text-xs font-medium text-[#F0B8C1]">
                            {filteredCities.length} CITIES AVAILABLE
                        </span>
                    </div>

                    {filteredCities.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredCities.map((city) => (
                                <CityCard
                                    key={city.id}
                                    city={city}
                                    onSelect={handleCitySelect}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-white/10 bg-[#19151A] px-5 py-12 text-center">
                            <div className="mb-4 text-3xl">⌕</div>

                            <h3 className="text-lg font-bold">
                                {loading
                                    ? 'Loading cities...'
                                    : error
                                        ? 'Unable to load cities'
                                        : 'City not found'}
                            </h3>

                            <p className="mt-2 text-sm text-[#998A90]">
                                {error ??
                                    'We currently support eight metropolitan cities. Try searching for another city.'}
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('')
                                    if (error) void dispatch(fetchCities())
                                }}
                                className="mt-5 rounded-full bg-[#B4233B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E05268]"
                            >
                                View All Cities
                            </button>
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="mt-16 border-t border-white/[0.08] pt-7 text-center">
                    <p className="text-sm text-[#998A90]">
                        Currently available in selected metropolitan cities.
                    </p>

                    <p className="mt-3 text-xs text-[#998A90]/70">
                        © {new Date().getFullYear()} EVENTSPACE. Discover. Book. Experience.
                    </p>
                </footer>
            </div>
        </main>
    )
}

export default CitySelection
