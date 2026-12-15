// Route-level helper components (kept separate from route arrays so
// React Fast Refresh works: this file only exports components).

import { Link, Navigate } from 'react-router-dom'

import { useCity } from '../context/CityContext'
import CustomerDashboard from '../pages/customer/CustomerDashboard'
import { ROUTES } from './routePaths'

// The dashboard lists events for one city, so a city must be chosen first.
export function CustomerDashboardRoute() {
    const { selectedCity } = useCity()

    if (!selectedCity) {
        return <Navigate to={ROUTES.customer.cities} replace />
    }

    return <CustomerDashboard />
}

interface PlaceholderPageProps {
    title: string
    description?: string
    backPath?: string
}

// Simple "coming soon" screen for routes whose pages are not built yet.
export function PlaceholderPage({
    title,
    description = 'This section is currently under development.',
    backPath = ROUTES.customer.dashboard,
}: PlaceholderPageProps) {
    return (
        <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-4 text-[#F5F0F1]">
            <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#E05268]">
                    EVENTSPACE
                </p>

                <h1 className="text-2xl font-bold">
                    {title}
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#998A90]">
                    {description}
                </p>

                <Link
                    to={backPath}
                    className="mt-7 inline-block rounded-xl bg-[#B4233B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E05268]"
                >
                    Go Back
                </Link>
            </div>
        </main>
    )
}

export function ForgotPasswordPage() {
    return (
        <PlaceholderPage
            title="Forgot Password?"
            description="Password recovery will be implemented when authentication is connected to the backend."
            backPath={ROUTES.customer.login}
        />
    )
}

export function VendorPlaceholderPage({
    title,
}: {
    title: string
}) {
    return (
        <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-4 text-[#F5F0F1]">
            <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#E05268]">
                    EVENTSPACE VENDOR
                </p>

                <h1 className="text-2xl font-bold">
                    {title}
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#998A90]">
                    This vendor section is currently under development.
                </p>
            </div>
        </main>
    )
}
