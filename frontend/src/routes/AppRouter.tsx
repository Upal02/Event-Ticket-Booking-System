
import {
    Navigate,
    Route,
    Routes,
    Link,
} from 'react-router-dom'

import { useCity } from '../context/CityContext'

import OTPVerification from '../pages/signup/OTPVerification'

import CustomerLogin from '../pages/login/CustomerLogin'
import VendorLogin from '../pages/login/VendorLogin'
import AdminLogin from '../pages/login/AdminLogin'

import CustomerSignup from '../pages/signup/CustomerSignup'
import VendorSignup from '../pages/signup/VendorSignup'

import CitySelection from '../pages/customer/CitySelection'
import CustomerDashboard from '../pages/customer/CustomerDashboard'

import { ROUTES } from './routePaths'

// Temporary city-selection guard.
// Authentication protection will be added when Redux is configured.
function CustomerDashboardRoute() {
    const { selectedCity } = useCity()

    if (!selectedCity) {
        return <Navigate to={ROUTES.customer.cities} replace />
    }

    return <CustomerDashboard />
}

// Temporary page for routes whose features are not implemented yet.
interface PlaceholderPageProps {
    title: string
    description?: string
    backPath?: string
}

function PlaceholderPage({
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

// Password recovery placeholder.
function ForgotPasswordPage() {
    return (
        <PlaceholderPage
            title="Forgot Password?"
            description="Password recovery will be implemented when authentication is connected to the backend."
            backPath={ROUTES.customer.login}
        />
    )
}

// Application route configuration.
function AppRouter() {
    return (
        <Routes>

            <Route
    path={ROUTES.auth.verifyOtp}
    element={<OTPVerification />}
/>

            {/* Customer authentication */}
            <Route
                path={ROUTES.customer.login}
                element={<CustomerLogin />}
            />

            <Route
                path={ROUTES.customer.signup}
                element={<CustomerSignup />}
            />

            <Route
                path={ROUTES.customer.forgotPassword}
                element={<ForgotPasswordPage />}
            />

            {/* Customer pages */}
            <Route
                path={ROUTES.customer.cities}
                element={<CitySelection />}
            />

            <Route
                path={ROUTES.customer.dashboard}
                element={<CustomerDashboardRoute />}
            />

            <Route
                path={ROUTES.customer.events}
                element={
                    <PlaceholderPage title="Explore Events" />
                }
            />

            <Route
                path={ROUTES.customer.eventDetails}
                element={
                    <PlaceholderPage title="Event Details" />
                }
            />

            <Route
                path={ROUTES.customer.search}
                element={
                    <PlaceholderPage title="Search Events" />
                }
            />

            <Route
                path={ROUTES.customer.bookings}
                element={
                    <PlaceholderPage title="My Bookings" />
                }
            />

            <Route
                path={ROUTES.customer.bookingDetails}
                element={
                    <PlaceholderPage title="Booking Details" />
                }
            />

            <Route
                path={ROUTES.customer.wishlist}
                element={
                    <PlaceholderPage title="My Wishlist" />
                }
            />

            <Route
                path={ROUTES.customer.profile}
                element={
                    <PlaceholderPage title="My Profile" />
                }
            />

            <Route
                path={ROUTES.customer.settings}
                element={
                    <PlaceholderPage title="Account Settings" />
                }
            />

            {/* Vendor authentication */}
            <Route
                path={ROUTES.vendor.login}
                element={<VendorLogin />}
            />

            <Route
                path={ROUTES.vendor.signup}
                element={<VendorSignup />}
            />

            {/* Vendor pages */}
            <Route
                path={ROUTES.vendor.dashboard}
                element={
                    <PlaceholderPage
                        title="Vendor Dashboard"
                        backPath={ROUTES.vendor.login}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.events}
                element={
                    <PlaceholderPage
                        title="Manage Events"
                        backPath={ROUTES.vendor.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.createEvent}
                element={
                    <PlaceholderPage
                        title="Create Event"
                        backPath={ROUTES.vendor.events}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.editEvent}
                element={
                    <PlaceholderPage
                        title="Edit Event"
                        backPath={ROUTES.vendor.events}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.bookings}
                element={
                    <PlaceholderPage
                        title="Vendor Bookings"
                        backPath={ROUTES.vendor.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.venues}
                element={
                    <PlaceholderPage
                        title="Venue Management"
                        backPath={ROUTES.vendor.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.analytics}
                element={
                    <PlaceholderPage
                        title="Vendor Analytics"
                        backPath={ROUTES.vendor.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.vendor.profile}
                element={
                    <PlaceholderPage
                        title="Vendor Profile"
                        backPath={ROUTES.vendor.dashboard}
                    />
                }
            />

            {/* Admin authentication */}
            <Route
                path={ROUTES.admin.login}
                element={<AdminLogin />}
            />

            {/* Admin pages */}
            <Route
                path={ROUTES.admin.dashboard}
                element={
                    <PlaceholderPage
                        title="Admin Dashboard"
                        backPath={ROUTES.admin.login}
                    />
                }
            />

            <Route
                path={ROUTES.admin.customers}
                element={
                    <PlaceholderPage
                        title="Manage Customers"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.vendors}
                element={
                    <PlaceholderPage
                        title="Manage Vendors"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.events}
                element={
                    <PlaceholderPage
                        title="Manage Events"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.bookings}
                element={
                    <PlaceholderPage
                        title="Manage Bookings"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.categories}
                element={
                    <PlaceholderPage
                        title="Manage Categories"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.reports}
                element={
                    <PlaceholderPage
                        title="Reports and Analytics"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            <Route
                path={ROUTES.admin.settings}
                element={
                    <PlaceholderPage
                        title="Admin Settings"
                        backPath={ROUTES.admin.dashboard}
                    />
                }
            />

            {/* Unknown routes */}
            <Route
                path="*"
                element={
                    <PlaceholderPage
                        title="404 - Page Not Found"
                        description="The page you're looking for doesn't exist."
                        backPath={ROUTES.customer.login}
                    />
                }
            />

        </Routes>
    )
}

export default AppRouter
