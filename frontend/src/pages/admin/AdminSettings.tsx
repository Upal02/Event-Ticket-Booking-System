// Admin settings: account summary, notification preferences and logout.
// Preferences are stored only in this browser's localStorage; they are not
// sent to the backend.

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import type { RootState, AppDispatch } from '../../store/store'
import { logoutUser } from '../../store/authSlice'
import { ROUTES } from '../../routes/routePaths'

interface NotificationPreferences {
    vendorRequests: boolean
    bookingUpdates: boolean
    platformAlerts: boolean
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
    vendorRequests: true,
    bookingUpdates: true,
    platformAlerts: true,
}

const STORAGE_KEY = 'eventspace_admin_preferences'

// Reads saved preferences, falling back to defaults for anything missing
// or malformed.
function getStoredPreferences(): NotificationPreferences {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (!stored) return DEFAULT_PREFERENCES

        const parsed = JSON.parse(stored)

        return {
            vendorRequests:
                typeof parsed.vendorRequests === 'boolean'
                    ? parsed.vendorRequests
                    : true,
            bookingUpdates:
                typeof parsed.bookingUpdates === 'boolean'
                    ? parsed.bookingUpdates
                    : true,
            platformAlerts:
                typeof parsed.platformAlerts === 'boolean'
                    ? parsed.platformAlerts
                    : true,
        }
    } catch {
        return DEFAULT_PREFERENCES
    }
}

function SettingsSection({
    title,
    description,
    children,
}: {
    title: string
    description: string
    children: React.ReactNode
}) {
    return (
        <section className="rounded-2xl border border-white/[0.07] bg-[#121219] p-6">
            <div className="mb-6">
                <h2 className="text-base font-semibold text-[#F5F0F1]">
                    {title}
                </h2>
                <p className="mt-1 text-xs text-[#8D8188]">
                    {description}
                </p>
            </div>

            {children}
        </section>
    )
}

function PreferenceToggle({
    title,
    description,
    checked,
    onChange,
}: {
    title: string
    description: string
    checked: boolean
    onChange: (value: boolean) => void
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-4 last:border-0 last:pb-0">
            <div>
                <p className="text-sm font-medium text-[#E8DDE1]">
                    {title}
                </p>
                <p className="mt-1 text-xs text-[#8D8188]">
                    {description}
                </p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={title}
                onClick={() => onChange(!checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    checked ? 'bg-[#E05268]' : 'bg-white/20'
                }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                        checked ? 'left-6' : 'left-1'
                    }`}
                />
            </button>
        </div>
    )
}

function AdminSettings() {
    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()

    const { user, isAuthenticated } = useSelector(
        (state: RootState) => state.auth
    )

    const [preferences, setPreferences] =
        useState<NotificationPreferences>(getStoredPreferences)

    const [logoutLoading, setLogoutLoading] = useState(false)

    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(preferences)
        )
    }, [preferences])

    const updatePreference = (
        key: keyof NotificationPreferences,
        value: boolean
    ) => {
        setPreferences((previous) => ({
            ...previous,
            [key]: value,
        }))
    }

    const resetPreferences = () => {
        setPreferences(DEFAULT_PREFERENCES)
    }

    const handleLogout = async () => {
        if (logoutLoading) return

        setLogoutLoading(true)

        try {
            await dispatch(logoutUser()).unwrap()
            navigate(ROUTES.admin.login, { replace: true })
        } finally {
            setLogoutLoading(false)
        }
    }

    const initials = user?.fullName
        ?.trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'A'

    const accountCreated = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : 'Not available'

    return (
        <div className="space-y-7">
            <div>
                <h2 className="text-xl font-semibold text-[#F5F0F1]">
                    Admin Settings
                </h2>
                <p className="mt-2 text-sm text-[#998A90]">
                    Manage your administrator account and preferences.
                </p>
            </div>

            {/* Account Information */}
            <SettingsSection
                title="Account Information"
                description="Your current administrator account details."
            >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E05268]/30 bg-[#E05268]/10 text-xl font-bold text-[#FF7185]">
                        {initials}
                    </div>

                    <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-white">
                            {user?.fullName || 'Administrator'}
                        </h3>
                        <p className="mt-1 text-sm text-[#998A90]">
                            {user?.email || 'Email unavailable'}
                        </p>

                        <span className="mt-3 inline-flex rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                            {user?.role || 'ADMIN'}
                        </span>
                    </div>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-5 border-t border-white/[0.06] pt-6 sm:grid-cols-2">
                    <div>
                        <p className="text-xs text-[#8D8188]">
                            Full Name
                        </p>
                        <p className="mt-2 text-sm font-medium text-[#E8DDE1]">
                            {user?.fullName || 'Not available'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-[#8D8188]">
                            Email Address
                        </p>
                        <p className="mt-2 break-all text-sm font-medium text-[#E8DDE1]">
                            {user?.email || 'Not available'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-[#8D8188]">
                            Phone Number
                        </p>
                        <p className="mt-2 text-sm font-medium text-[#E8DDE1]">
                            {user?.phone || 'Not available'}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-[#8D8188]">
                            Account Created
                        </p>
                        <p className="mt-2 text-sm font-medium text-[#E8DDE1]">
                            {accountCreated}
                        </p>
                    </div>
                </div>

                <p className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs leading-5 text-[#8D8188]">
                    Account details are currently read-only. Profile editing
                    will require a connected backend update endpoint.
                </p>
            </SettingsSection>

            {/* Notification Preferences */}
            <SettingsSection
                title="Notification Preferences"
                description="Control your local administrator notification preferences."
            >
                <PreferenceToggle
                    title="Vendor Requests"
                    description="Receive preference alerts for new vendor submissions."
                    checked={preferences.vendorRequests}
                    onChange={(value) =>
                        updatePreference('vendorRequests', value)
                    }
                />

                <PreferenceToggle
                    title="Booking Updates"
                    description="Enable preference alerts for booking activity."
                    checked={preferences.bookingUpdates}
                    onChange={(value) =>
                        updatePreference('bookingUpdates', value)
                    }
                />

                <PreferenceToggle
                    title="Platform Alerts"
                    description="Enable general platform administration alerts."
                    checked={preferences.platformAlerts}
                    onChange={(value) =>
                        updatePreference('platformAlerts', value)
                    }
                />

                <div className="mt-6 flex flex-col justify-between gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-[#8D8188]">
                        Preferences are saved in this browser only.
                    </p>

                    <button
                        type="button"
                        onClick={resetPreferences}
                        className="text-left text-xs font-semibold text-[#E05268] transition hover:text-[#FF7185] sm:text-right"
                    >
                        Restore Defaults
                    </button>
                </div>
            </SettingsSection>

            {/* Security and Session */}
            <SettingsSection
                title="Security & Session"
                description="Review your current administrator session."
            >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-[#E8DDE1]">
                            Authentication Status
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                            <span
                                className={`h-2 w-2 rounded-full ${
                                    isAuthenticated
                                        ? 'bg-emerald-400'
                                        : 'bg-red-400'
                                }`}
                            />

                            <span className="text-xs text-[#A99DA4]">
                                {isAuthenticated
                                    ? 'Authenticated session'
                                    : 'No active session'}
                            </span>
                        </div>
                    </div>

                    <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-[#A99DA4]">
                        Role: {user?.role || 'Unknown'}
                    </span>
                </div>

                <div className="mt-6 border-t border-white/[0.06] pt-5">
                    <p className="text-sm font-medium text-[#E8DDE1]">
                        Password & Account Security
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#8D8188]">
                        Password changes and account security management
                        require dedicated backend endpoints. They are not
                        available in the current frontend implementation.
                    </p>
                </div>

                <div className="mt-6 border-t border-white/[0.06] pt-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-medium text-[#E8DDE1]">
                                Sign Out
                            </p>
                            <p className="mt-1 text-xs text-[#8D8188]">
                                End your current administrator session.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => void handleLogout()}
                            disabled={logoutLoading || !isAuthenticated}
                            className="rounded-xl border border-red-500/25 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {logoutLoading ? 'Signing Out...' : 'Sign Out'}
                        </button>
                    </div>
                </div>
            </SettingsSection>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-xs leading-6 text-[#8D8188]">
                    EVENTSPACE Administration Panel · Settings
                </p>
            </div>
        </div>
    )
}

export default AdminSettings