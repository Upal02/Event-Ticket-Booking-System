// Top-level route table. Each portal (customer, vendor, admin) defines its
// own routes in a separate file; they are combined here with the shared
// routes. The '*' catch-all must stay last.
import { useRoutes, type RouteObject, Link } from 'react-router-dom'

import OTPVerification from '../pages/signup/OTPVerification'

import { customerRoutes } from './CustomerRouter'
import { vendorRoutes } from './VendorRouter'
import { adminRoutes } from './AdminRouter'

import { ROUTES } from './routePaths'

function NotFoundPage() {
    return (
        <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-4 text-[#F5F0F1]">
            <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#E05268]">
                    EVENTSPACE
                </p>

                <h1 className="text-2xl font-bold">
                    404 - Page Not Found
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#998A90]">
                    The page you're looking for doesn't exist.
                </p>

                <Link
                    to={ROUTES.customer.login}
                    className="mt-7 inline-block rounded-xl bg-[#B4233B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E05268]"
                >
                    Go to Home
                </Link>
            </div>
        </main>
    )
}

function AppRouter() {
    const sharedRoutes: RouteObject[] = [
        // OTP verification is shared by customer and vendor sign-up.
        {
            path: ROUTES.auth.verifyOtp,
            element: <OTPVerification />,
        },
        {
            path: '*',
            element: <NotFoundPage />,
        },
    ]

    const routes = [
        ...customerRoutes,
        ...vendorRoutes,
        ...adminRoutes,
        ...sharedRoutes,
    ]

    return useRoutes(routes)
}

export default AppRouter
