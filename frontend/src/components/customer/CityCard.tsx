// Selectable card for one city on the city selection screen.

import type { City } from '../../types/customer/city'

interface CityCardProps {
    city: City
    onSelect: (city: City) => void
}

function CityCard({ city, onSelect }: CityCardProps) {
    return (
        <button
            type="button"
            onClick={() => onSelect(city)}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#19151A] p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#B4233B]/70 hover:bg-[#241B21] hover:shadow-[0_12px_35px_rgba(180,35,59,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E05268]"
        >
            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#B4233B]/10 blur-2xl transition group-hover:bg-[#B4233B]/25" />

            <div className="relative flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-bold text-[#F5F0F1] transition group-hover:text-[#F0B8C1]">
                        {city.name}
                    </h3>

                    <p className="mt-1 text-sm text-[#998A90]">
                        {city.state}
                    </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F0B8C1] transition group-hover:border-[#B4233B]/50 group-hover:bg-[#B4233B]/20">
                    →
                </span>
            </div>

            <div className="relative mt-5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-0 rounded-full bg-[#B4233B] transition-all duration-500 group-hover:w-full" />
            </div>
        </button>
    )
}

export default CityCard
