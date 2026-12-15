import {
    Navigate,
    type RouteObject,
} from 'react-router-dom'

import AdminLayout from '../layouts/AdminLayout'
import AdminLogin from '../pages/login/AdminLogin'
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminEventRequests from '../pages/admin/AdminEventRequests'
import AdminVendors from '../pages/admin/AdminVendors'
import AdminCustomers from '../pages/admin/AdminCustomers'
import AdminEvents from '../pages/admin/AdminEvents'
import AdminBookings from '../pages/admin/AdminBookings'
import AdminReports from '../pages/admin/AdminReports'
import AdminSettings from '../pages/admin/AdminSettings'

import { ROUTES } from './routePaths'
import ProtectedRoute from './ProtectedRoute'

// Admin routes. Everything under /admin requires an ADMIN session and is
// rendered inside AdminLayout (sidebar + header), which shows the matching
// child page through its <Outlet />.
export const adminRoutes: RouteObject[] = [
    {
        path: ROUTES.admin.login,
        element: <AdminLogin />,
    },
    {
        element: <ProtectedRoute role="ADMIN" />,
        children: [
            {
                path: '/admin',
                element: <AdminLayout />,
                children: [
                    {
                        index: true,
                        element: <Navigate to="dashboard" replace />,
                    },
                    {
                        path: 'dashboard',
                        element: <AdminDashboard />,
                    },
                    {
                        path: 'vendors',
                        element: <AdminVendors />,
                    },
                    {
                        path: 'requests',
                        element: <AdminEventRequests />,
                    },
                    {
                        path: 'customers',
                        element: <AdminCustomers />,
                    },
                    {
                        path: 'events',
                        element: <AdminEvents />,
                    },
                    {
                        path: 'bookings',
                        element: <AdminBookings />,
                    },
                    {
                        path: 'reports',
                        element: <AdminReports />,
                    },
                    {
                        path: 'settings',
                        element: <AdminSettings />,
                    },
                ],
            },
        ],
    },
]
