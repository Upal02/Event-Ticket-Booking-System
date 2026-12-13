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

const LOGIN_PATHS: Record<AccountType, string> = {
    CUSTOMER: ROUTES.customer.login,
    VENDOR: ROUTES.vendor.login,
    ADMIN: ROUTES.admin.login,
}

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
