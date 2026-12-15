
import type { RouteObject } from 'react-router-dom'

import VendorLogin from '../pages/login/VendorLogin'
import VendorSignup from '../pages/signup/VendorSignup'
import VendorDashboard from '../pages/vendor/VendorDashboard'

import { ROUTES } from './routePaths'
import ProtectedRoute from './ProtectedRoute'
import { VendorPlaceholderPage } from './RouteElements'

// All vendor routes are maintained independently here.
// The dashboard holds the working vendor features (requests, stats); the
// other protected paths are placeholders for sections not yet built.
export const vendorRoutes: RouteObject[] = [
    {
        path: ROUTES.vendor.login,
        element: <VendorLogin />,
    },
    {
        path: ROUTES.vendor.signup,
        element: <VendorSignup />,
    },
    {
        element: <ProtectedRoute role="VENDOR" />,
        children: [
            {
                path: ROUTES.vendor.dashboard,
                element: <VendorDashboard />,
            },
            {
                path: ROUTES.vendor.events,
                element: <VendorPlaceholderPage title="Manage Events" />,
            },
            {
                path: ROUTES.vendor.createEvent,
                element: <VendorPlaceholderPage title="Create Event" />,
            },
            {
                path: ROUTES.vendor.editEvent,
                element: <VendorPlaceholderPage title="Edit Event" />,
            },
            {
                path: ROUTES.vendor.bookings,
                element: <VendorPlaceholderPage title="Vendor Bookings" />,
            },
            {
                path: ROUTES.vendor.venues,
                element: <VendorPlaceholderPage title="Venue Management" />,
            },
            {
                path: ROUTES.vendor.analytics,
                element: <VendorPlaceholderPage title="Vendor Analytics" />,
            },
            {
                path: ROUTES.vendor.profile,
                element: <VendorPlaceholderPage title="Vendor Profile" />,
            },
        ],
    },
]
