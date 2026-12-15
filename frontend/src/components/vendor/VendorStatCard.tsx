// Small summary card (title, value, description, icon) for dashboard stats.

import type { ReactNode } from 'react'

interface VendorStatCardProps {
    title: string
    value: number | string
    description: string
    icon: ReactNode
}

function VendorStatCard({
    title,
    value,
    description,
    icon,
}: VendorStatCardProps) {
    return (
        <div className="
            rounded-2xl
            border border-[#33252B]
            bg-[#19151A]
            p-5
            transition-all duration-300
            hover:border-[#B4233B]/50
            hover:shadow-[0_0_25px_rgba(180,35,59,0.10)]
        ">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-[#998A90]">
                        {title}
                    </p>

                    <p className="mt-3 text-3xl font-semibold text-[#F5F0F1]">
                        {value}
                    </p>
                </div>

                <div className="
                    flex h-11 w-11 shrink-0 items-center justify-center
                    rounded-xl
                    border border-[#B4233B]/20
                    bg-[#B4233B]/10
                    text-[#E05268]
                ">
                    {icon}
                </div>
            </div>

            <p className="mt-4 text-xs text-[#998A90]">
                {description}
            </p>
        </div>
    )
}

export default VendorStatCard
