// Shell for every admin page: collapsible sidebar, mobile drawer and header.
// Child pages render through <Outlet />. It also loads the shared admin data
// (vendors, requests, events, bookings) once, so pages can read it from Redux.

import { useEffect, useState, type ReactNode } from 'react'
import {
    Link,
    NavLink,
    Outlet,
    useLocation,
    useNavigate,
} from 'react-router-dom'
import { useDispatch } from 'react-redux'

import type { AppDispatch } from '../store/store'
import { logoutUser } from '../store/authSlice'
import { fetchAdminVendorData } from '../store/vendorSlice'
import { fetchAdminEvents } from '../store/eventSlice'
import { fetchAllBookings } from '../store/bookingSlice'
import { ROUTES } from '../routes/routePaths'

interface NavigationItem {
    label: string
    path: string
    icon: string
}

const navigation: NavigationItem[] = [
    { label: 'Overview', path: ROUTES.admin.dashboard, icon: 'grid' },
    { label: 'Vendors', path: ROUTES.admin.vendors, icon: 'users' },
    { label: 'Event Requests', path: '/admin/requests', icon: 'clipboard' },
    { label: 'Customers', path: ROUTES.admin.customers, icon: 'user' },
    { label: 'Event Management', path: ROUTES.admin.events, icon: 'calendar' },
    { label: 'Bookings', path: ROUTES.admin.bookings, icon: 'ticket' },
    { label: 'Reports', path: ROUTES.admin.reports, icon: 'chart' },
    { label: 'Settings', path: ROUTES.admin.settings, icon: 'settings' },
]

// Header title for each admin path, taken from the navigation labels.
const pageTitles: Record<string, string> = Object.fromEntries(
    navigation.map((item) => [item.path, item.label]),
)

const scrollbarStyles =
    '[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.14)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb:hover]:bg-white/20'

function NavigationIcon({ name }: { name: string }) {
    const commonProps = {
        className: 'h-5 w-5 shrink-0',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        viewBox: '0 0 24 24',
        'aria-hidden': true as const,
    }

    const paths: Record<string, ReactNode> = {
        grid: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </>
        ),
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        clipboard: (
            <>
                <rect x="5" y="4" width="14" height="17" rx="2" />
                <path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3" />
            </>
        ),
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        ticket: (
            <>
                <path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 0 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z" />
                <path d="M13 4v16" strokeDasharray="3 3" />
            </>
        ),
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m7 14 4-4 4 3 6-7" />
            </>
        ),
        settings: (
            <>
                <circle cx="12" cy="12" r="3" />
                <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4L5.7 15a8 8 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8H12l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.8Z" />
            </>
        ),
    }

    return <svg {...commonProps}>{paths[name] ?? paths.grid}</svg>
}

function AdminLayout() {
    const location = useLocation()
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()

    // Load platform data used across the admin pages.
    useEffect(() => {
        void dispatch(fetchAdminVendorData())
        void dispatch(fetchAdminEvents())
        void dispatch(fetchAllBookings())
    }, [dispatch])

    // Sidebar collapsed/expanded preference is remembered in localStorage.
    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem('eventspace_admin_sidebar') === 'collapsed'
    })

    const [mobileOpen, setMobileOpen] = useState(false)

    const currentPage =
        pageTitles[location.pathname] ?? 'Administration'

    useEffect(() => {
        localStorage.setItem(
            'eventspace_admin_sidebar',
            collapsed ? 'collapsed' : 'expanded',
        )
    }, [collapsed])

    // Close the mobile menu whenever the route changes.
    const [lastPathname, setLastPathname] = useState(location.pathname)

    if (lastPathname !== location.pathname) {
        setLastPathname(location.pathname)
        setMobileOpen(false)
    }

    useEffect(() => {
        if (!mobileOpen) return

        // Prevent the page behind the open mobile drawer from scrolling.
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [mobileOpen])

    const handleLogout = async () => {
        await dispatch(logoutUser())
        navigate(ROUTES.admin.login, { replace: true })
    }

    const desktopSidebarWidth = collapsed
        ? 'lg:w-[88px]'
        : 'lg:w-[264px]'

    const mainOffset = collapsed
        ? 'lg:ml-[88px]'
        : 'lg:ml-[264px]'

    return (
        <div className="h-dvh overflow-hidden bg-[#0B0B10] text-[#F5F0F1]">

            {/* Mobile Navigation Backdrop */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                />
            )}

            {/* Fixed Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 flex h-dvh
                    flex-col overflow-hidden border-r border-white/[0.07]
                    bg-[#101016] shadow-[10px_0_40px_rgba(0,0,0,0.15)]
                    transition-[width,transform] duration-300 ease-in-out
                    ${desktopSidebarWidth}
                    ${
                        mobileOpen
                            ? 'visible w-[280px] translate-x-0'
                            : 'invisible w-[280px] -translate-x-full lg:visible lg:translate-x-0'
                    }
                `}
            >
                {/* Brand */}
                <div
                    className={`flex h-[84px] shrink-0 items-center border-b border-white/[0.07] ${
                        collapsed
                            ? 'justify-center px-3'
                            : 'justify-between px-6'
                    }`}
                >
                    <Link
                        to={ROUTES.admin.dashboard}
                        className="text-2xl font-black tracking-tight"
                        onClick={() => setMobileOpen(false)}
                    >
                        {collapsed ? (
                            <span className="text-[#E05268]">ES</span>
                        ) : (
                            <>
                                EVENT<span className="text-[#E05268]">SPACE</span>
                            </>
                        )}
                    </Link>

                    {!collapsed && (
                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8D8188]">
                            Admin
                        </span>
                    )}
                </div>

                {/* Scrollable Navigation */}
                <div
                    className={`min-h-0 flex-1 overflow-y-auto overscroll-contain py-7 ${scrollbarStyles}`}
                >
                    {!collapsed && (
                        <p className="mb-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#71666D]">
                            Main Menu
                        </p>
                    )}

                    <nav
                        aria-label="Admin navigation"
                        className="space-y-1 px-3"
                    >
                        {navigation.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end
                                title={collapsed ? item.label : undefined}
                                onClick={() => setMobileOpen(false)}
                                className={({ isActive }) =>
                                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                                        collapsed ? 'justify-center' : ''
                                    } ${
                                        isActive
                                            ? 'border border-[#E05268]/20 bg-[#E05268]/10 text-[#FF7185] shadow-[0_0_18px_rgba(224,82,104,0.07)]'
                                            : 'border border-transparent text-[#A99DA4] hover:bg-white/[0.04] hover:text-white'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span
                                            className={
                                                isActive
                                                    ? 'text-[#FF7185]'
                                                    : 'text-[#81747B] transition group-hover:text-white'
                                            }
                                        >
                                            <NavigationIcon name={item.icon} />
                                        </span>

                                        {!collapsed && (
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Fixed Sidebar Footer */}
                <div className="shrink-0 border-t border-white/[0.07] bg-[#101016] p-3">
                    {!collapsed && (
                        <div className="mb-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                            <p className="text-sm font-semibold">
                                Administrator
                            </p>

                            <p className="mt-1 text-[11px] text-[#8D8188]">
                                EVENTSPACE Control Panel
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => void handleLogout()}
                        title={collapsed ? 'Log Out' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#A99DA4] transition hover:bg-red-500/10 hover:text-red-400 ${
                            collapsed ? 'justify-center' : ''
                        }`}
                    >
                        <span className="text-lg" aria-hidden="true">
                            ↪
                        </span>

                        {!collapsed && 'Log Out'}
                    </button>

                    {/* Desktop Collapse Control */}
                    <button
                        type="button"
                        onClick={() => setCollapsed((previous) => !previous)}
                        aria-label={
                            collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                        }
                        title={
                            collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                        }
                        className="mt-2 hidden w-full items-center justify-center rounded-xl border border-white/[0.07] py-3 text-[#A99DA4] transition hover:border-[#E05268]/30 hover:bg-[#E05268]/10 hover:text-[#FF7185] lg:flex"
                    >
                        <span className="text-xl leading-none">
                            {collapsed ? '›' : '‹'}
                        </span>
                    </button>
                </div>
            </aside>

            {/* Main Content Scroll Area */}
            <main
                className={`h-dvh min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain transition-[margin] duration-300 ease-in-out ${mainOffset} ${scrollbarStyles}`}
            >
                {/* Header */}
                <header className="sticky top-0 z-30 flex min-h-[84px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0B0B10]/95 px-5 py-4 backdrop-blur-xl sm:px-8 lg:px-10">
                    <div className="flex min-w-0 items-center gap-3">

                        {/* Mobile Menu Button */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation"
                            aria-expanded={mobileOpen}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] text-[#C6BAC1] transition hover:border-[#E05268]/30 hover:bg-[#E05268]/10 hover:text-[#FF7185] lg:hidden"
                        >
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    d="M4 7h16M4 12h16M4 17h16"
                                />
                            </svg>
                        </button>

                        <div className="min-w-0">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8D8188]">
                                Administration / {currentPage}
                            </p>

                            <h1 className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl">
                                {currentPage}
                            </h1>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold">
                                Admin Panel
                            </p>

                            <p className="mt-1 text-[11px] text-[#8D8188]">
                                EVENTSPACE
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E05268]/30 bg-[#E05268]/10 text-sm font-bold text-[#FF7185]">
                            A
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="min-h-[calc(100%-84px)] px-5 py-7 sm:px-8 lg:px-10">
                    <Outlet />
                </div>

                <footer className="px-5 pb-6 text-center text-[10px] tracking-wide text-[#62575E] sm:px-8 lg:px-10">
                    EVENTSPACE Administration Panel
                </footer>
            </main>
        </div>
    )
}

export default AdminLayout
