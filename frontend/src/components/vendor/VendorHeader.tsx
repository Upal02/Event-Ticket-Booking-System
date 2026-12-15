// Top bar of the vendor dashboard: title and description for the active
// section plus the vendor's initials.

import type { VendorDashboardSection } from '../../types/vendor/vendor'

interface VendorHeaderProps {
    activeSection: VendorDashboardSection
    ownerName: string
}

interface SectionContent {
    title: string
    description: string
}

const sectionContent: Record<VendorDashboardSection, SectionContent> = {
    overview: {
        title: 'Dashboard Overview',
        description: 'Track your event requests and business performance.',
    },
    'create-request': {
        title: 'Create Event Request',
        description: 'Submit a new event proposal for admin review.',
    },
    pending: {
        title: 'Pending Requests',
        description: 'Track event proposals currently awaiting review.',
    },
    approved: {
        title: 'Approved Events',
        description: 'View events approved by the administration.',
    },
    'past-events': {
        title: 'Past Events',
        description: 'Review your completed events and their performance.',
    },
    profile: {
        title: 'Business Profile',
        description: 'View and manage your business information.',
    },
}

function VendorHeader({
    activeSection,
    ownerName,
}: VendorHeaderProps) {
    const currentSection = sectionContent[activeSection]

    const initials = ownerName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')

    return (
        <header className="
            flex flex-col gap-5
            border-b border-[#33252B]
            bg-[#0B0B10]/80
            px-5 py-5
            backdrop-blur-xl
            sm:flex-row sm:items-center sm:justify-between
            sm:px-8
        ">
            {/* Current section information */}
            <div>
                <h1 className="text-xl font-semibold tracking-tight text-[#F5F0F1] sm:text-2xl">
                    {currentSection.title}
                </h1>

                <p className="mt-1 text-sm text-[#998A90]">
                    {currentSection.description}
                </p>
            </div>

            {/* Vendor account information */}
            <div className="flex items-center gap-3">
                <div className="
                    flex h-10 w-10 items-center justify-center
                    rounded-full
                    border border-[#B4233B]/30
                    bg-[#B4233B]/15
                    text-sm font-semibold text-[#F0B8C1]
                ">
                    {initials || 'V'}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F5F0F1]">
                        {ownerName}
                    </p>

                    <p className="mt-0.5 text-xs text-[#998A90]">
                        Vendor Account
                    </p>
                </div>
            </div>
        </header>
    )
}

export default VendorHeader
