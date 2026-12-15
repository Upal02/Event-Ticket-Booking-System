// Vendor dashboard navigation. The dashboard is a single page; choosing an
// item switches the visible section rather than changing the URL.

import type { VendorDashboardSection } from '../../types/vendor/vendor'

interface VendorSidebarProps {
    activeSection: VendorDashboardSection
    onSectionChange: (section: VendorDashboardSection) => void
    businessName: string
    ownerName: string
    onLogout: () => void
}

interface NavigationItem {
    id: VendorDashboardSection
    label: string
    icon: string
}

const navigationItems: NavigationItem[] = [
    {
        id: 'overview',
        label: 'Overview',
        icon: '▦',
    },
    {
        id: 'create-request',
        label: 'Create Event Request',
        icon: '+',
    },
    {
        id: 'pending',
        label: 'Pending Requests',
        icon: '◷',
    },
    {
        id: 'approved',
        label: 'Approved Events',
        icon: '✓',
    },
    {
        id: 'past-events',
        label: 'Past Events',
        icon: '◫',
    },
    {
        id: 'profile',
        label: 'Business Profile',
        icon: '♙',
    },
]

function VendorSidebar({
    activeSection,
    onSectionChange,
    businessName,
    ownerName,
    onLogout,
}: VendorSidebarProps) {
    return (
        <aside className="
            flex h-full w-full flex-col
            border-r border-[#33252B]
            bg-[#19151A]
            p-5
        ">
            {/* Business identity */}
            <div className="mb-8 border-b border-[#33252B] pb-6">
                <div className="flex items-center gap-3">
                    <div className="
                        flex h-11 w-11 shrink-0 items-center justify-center
                        rounded-xl bg-[#B4233B]
                        text-lg font-bold text-white
                    ">
                        {businessName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-[#F5F0F1]">
                            {businessName}
                        </h2>

                        <p className="mt-1 text-xs text-[#998A90]">
                            Vendor Portal
                        </p>
                    </div>
                </div>

                <p className="mt-4 truncate text-xs text-[#998A90]">
                    Logged in as {ownerName}
                </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2" aria-label="Vendor navigation">
                <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#998A90]">
                    Workspace
                </p>

                {navigationItems.map((item) => {
                    const isActive = activeSection === item.id

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSectionChange(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`
                                flex w-full items-center gap-3
                                rounded-xl px-3 py-3
                                text-left text-sm font-medium
                                transition-all duration-200
                                ${
                                    isActive
                                        ? 'border border-[#B4233B]/30 bg-[#B4233B]/15 text-[#F0B8C1] shadow-[0_0_18px_rgba(180,35,59,0.08)]'
                                        : 'border border-transparent text-[#998A90] hover:bg-[#241B21] hover:text-[#F5F0F1]'
                                }
                            `}
                        >
                            <span className="
                                flex h-7 w-7 shrink-0 items-center justify-center
                                rounded-lg text-base
                            ">
                                {item.icon}
                            </span>

                            <span>{item.label}</span>
                        </button>
                    )
                })}
            </nav>

            {/* Footer */}
            <div className="mt-6 border-t border-[#33252B] pt-5">
                <p className="text-xs leading-relaxed text-[#998A90]">
                    Manage your events and track your business performance.
                </p>

                <button
                    type="button"
                    onClick={onLogout}
                    className="mt-4 flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-left text-sm font-medium text-[#998A90] transition-all duration-200 hover:border-[#B4233B]/30 hover:bg-[#B4233B]/10 hover:text-[#F0B8C1]"
                >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base">
                        ⏻
                    </span>
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    )
}

export default VendorSidebar
