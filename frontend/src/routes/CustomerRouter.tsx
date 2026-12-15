
import {
    Navigate,
    type RouteObject,
} from 'react-router-dom'

import CustomerLogin from '../pages/login/CustomerLogin'
import CustomerSignup from '../pages/signup/CustomerSignup'

import CitySelection from '../pages/customer/CitySelection'
import CustomerProfile from '../pages/customer/CustomerProfile'
import EventDetails from '../pages/customer/EventDetails'
import TicketSelection from '../pages/customer/TicketSelection'
import BookingSummary from '../pages/customer/BookingSummary'
import Checkout from '../pages/customer/Checkout'
import BookingConfirmation from '../pages/customer/BookingConfirmation'

import { ROUTES } from './routePaths'
import ProtectedRoute from './ProtectedRoute'
import {
    CustomerDashboardRoute,
    ForgotPasswordPage,
    PlaceholderPage,
} from './RouteElements'

// All customer routes are maintained independently here.
// Login, sign-up and forgot-password are public; everything else needs a
// CUSTOMER session. Old standalone pages (bookings, wishlist, settings) now
// redirect to the profile page, which contains those sections.
export const customerRoutes: RouteObject[] = [
    {
        path: ROUTES.customer.login,
        element: <CustomerLogin />,
    },
    {
        path: ROUTES.customer.signup,
        element: <CustomerSignup />,
    },
    {
        path: ROUTES.customer.forgotPassword,
        element: <ForgotPasswordPage />,
    },
    {
        element: <ProtectedRoute role="CUSTOMER" />,
        children: [
            {
                path: ROUTES.customer.cities,
                element: <CitySelection />,
            },
            {
                path: ROUTES.customer.dashboard,
                element: <CustomerDashboardRoute />,
            },
            {
                path: ROUTES.customer.events,
                element: <PlaceholderPage title="Explore Events" />,
            },
            // Booking journey: details -> tickets -> summary -> checkout -> confirmation.
            {
                path: ROUTES.customer.eventDetails,
                element: <EventDetails />,
            },
            {
                path: ROUTES.customer.ticketSelection,
                element: <TicketSelection />,
            },
            {
                path: ROUTES.customer.bookingSummary,
                element: <BookingSummary />,
            },
            {
                path: ROUTES.customer.checkout,
                element: <Checkout />,
            },
            {
                path: ROUTES.customer.bookingConfirmation,
                element: <BookingConfirmation />,
            },
            {
                path: ROUTES.customer.search,
                element: <PlaceholderPage title="Search Events" />,
            },
            {
                path: ROUTES.customer.bookings,
                element: <Navigate to={ROUTES.customer.profile} replace />,
            },
            {
                path: ROUTES.customer.bookingDetails,
                element: <PlaceholderPage title="Booking Details" />,
            },
            {
                path: ROUTES.customer.wishlist,
                element: <Navigate to={ROUTES.customer.profile} replace />,
            },
            {
                path: ROUTES.customer.profile,
                element: <CustomerProfile />,
            },
            {
                path: ROUTES.customer.settings,
                element: <Navigate to={ROUTES.customer.profile} replace />,
            },
        ],
    },
]
