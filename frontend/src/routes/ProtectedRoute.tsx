import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
    clearAuthSession,
    getStoredSession,
    setAuthSession,
} from '../store/authSlice'
import type { AccountType } from '../services/authService'
import { ROUTES } from './routePaths'

// Where to send a visitor who is not logged in, per portal.
const LOGIN_PATHS: Record<AccountType, string> = {
    CUSTOMER: ROUTES.customer.login,
    VENDOR: ROUTES.vendor.login,
    ADMIN: ROUTES.admin.login,
}

// Where to send a logged-in user who opens another role's portal.
const HOME_PATHS: Record<AccountType, string> = {
    CUSTOMER: ROUTES.customer.cities,
    VENDOR: ROUTES.vendor.dashboard,
    ADMIN: ROUTES.admin.dashboard,
}

interface ProtectedRouteProps {
    role: AccountType
}

// Frontend access control for UX only: the backend must still authorize
// every request using the JWT.
// Used as a layout route: wrap child routes with <ProtectedRoute role="..." />
// and they render through <Outlet /> only for that role.
function ProtectedRoute({ role }: ProtectedRouteProps) {
    const location = useLocation()
    const dispatch = useAppDispatch()
    const reduxToken = useAppSelector((state) => state.auth.token)

    // Login pages persist the session directly to storage, so storage is the
    // source of truth (it also drops expired tokens). Keep Redux in sync.
    const storedSession = getStoredSession()
    const storedToken = storedSession?.token ?? null

    useEffect(() => {
        if (storedToken === reduxToken) return

        const session = getStoredSession()

        if (session) {
            dispatch(setAuthSession(session))
        } else {
            dispatch(clearAuthSession())
        }
    }, [dispatch, storedToken, reduxToken])

    const activeUser = storedSession?.user

    // The requested path is passed as `from` in location state. The login
    // pages do not read it yet; they always go to the role's home page.
    if (!activeUser) {
        return (
            <Navigate
                to={LOGIN_PATHS[role]}
                replace
                state={{ from: location.pathname }}
            />
        )
    }

    if (activeUser.role !== role) {
        return <Navigate to={HOME_PATHS[activeUser.role]} replace />
    }

    return <Outlet />
}

export default ProtectedRoute
