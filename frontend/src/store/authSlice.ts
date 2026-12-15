/**
 * Authentication state: the logged-in user and token, login status, and the
 * in-progress sign-up (pending registration awaiting OTP).
 *
 * The initial state is restored from localStorage on load, so a refresh
 * keeps the user logged in. ProtectedRoute reads `isAuthenticated` and
 * `user.role` from here to guard each portal.
 */
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import {
    registerAccount,
    verifyRegistration,
    loginAccount,
    logoutSession,
    clearStoredSession,
    storeSession,
    type AuthUser,
    type LoginCredentials,
    type RegistrationAccountType,
} from '../services/authService'
import {
    TOKEN_STORAGE_KEY,
    USER_STORAGE_KEY,
} from '../services/api'

// ============================================
// TYPES
// ============================================

export type UserRole = RegistrationAccountType

export interface RegistrationData {
    fullName: string
    email: string
    phone: string
    password: string
    role: UserRole
    businessName?: string
}

// Registration held by the backend while awaiting OTP (no password kept).
export type PendingRegistration = Omit<RegistrationData, 'password'> & {
    registrationId: string
    otpExpiresAt: string
}

interface AuthSession {
    user: AuthUser
    token: string
}

interface AuthState {
    user: AuthUser | null
    token: string | null
    isAuthenticated: boolean

    loginStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    loginError: string | null

    pendingRegistration: PendingRegistration | null
    otpVerified: boolean
    registrationStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    registrationError: string | null
}

// ============================================
// SESSION RESTORATION
// ============================================

// Reads the JWT "exp" claim. The backend still verifies the signature;
// this only avoids restoring a session that has already expired.
const isTokenExpired = (token: string): boolean => {
    try {
        const payloadSegment = token.split('.')[1]

        if (!payloadSegment) return true

        const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(atob(base64)) as { exp?: number }

        return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
    } catch {
        return true
    }
}

// Restores a valid persisted session, clearing invalid or expired ones.
export const getStoredSession = (): AuthSession | null => {
    if (typeof window === 'undefined') {
        return null
    }

    try {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY)
        const storedUser = localStorage.getItem(USER_STORAGE_KEY)

        if (!token || !storedUser) {
            return null
        }

        const user = JSON.parse(storedUser) as AuthUser

        if (
            isTokenExpired(token) ||
            !user.id ||
            !['CUSTOMER', 'VENDOR', 'ADMIN'].includes(user.role)
        ) {
            clearStoredSession()
            return null
        }

        return { user, token }
    } catch {
        clearStoredSession()
        return null
    }
}

// Runs once when this module is first imported (store creation).
const storedSession = getStoredSession()

// ============================================
// INITIAL STATE
// ============================================

const initialState: AuthState = {
    user: storedSession?.user ?? null,
    token: storedSession?.token ?? null,
    isAuthenticated: Boolean(storedSession),

    loginStatus: 'idle',
    loginError: null,

    pendingRegistration: null,
    otpVerified: false,
    registrationStatus: 'idle',
    registrationError: null,
}

// ============================================
// LOGIN THUNK
// ============================================

// Retained for compatibility with existing application code.
// Login pages may also call loginAccount directly through Axios.
export const loginUser = createAsyncThunk<
    AuthSession,
    LoginCredentials,
    { rejectValue: string }
>(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            return await loginAccount(credentials)
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Login failed. Please try again.',
            )
        }
    },
)

// ============================================
// REGISTRATION AND OTP THUNKS
// ============================================

// Step 1: submit sign-up details; the backend validates and holds them.
export const registerUser = createAsyncThunk<
    PendingRegistration,
    RegistrationData,
    { rejectValue: string }
>(
    'auth/registerUser',
    async (registrationData, { rejectWithValue }) => {
        try {
            const pending = await registerAccount({
                accountType: registrationData.role,
                fullName: registrationData.fullName,
                email: registrationData.email,
                phone: registrationData.phone,
                password: registrationData.password,
                confirmPassword: registrationData.password,
                ...(registrationData.role === 'VENDOR'
                    ? { businessName: registrationData.businessName }
                    : {}),
            })

            // The password is never kept in Redux.
            return {
                fullName: registrationData.fullName,
                email: registrationData.email,
                phone: registrationData.phone,
                role: registrationData.role,
                ...(registrationData.businessName
                    ? { businessName: registrationData.businessName }
                    : {}),
                registrationId: pending.registrationId,
                otpExpiresAt: pending.otpExpiresAt,
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Registration failed. Please try again.',
            )
        }
    },
)

// Step 2: the backend verifies the OTP, creates the account and
// returns a session (development OTP: 0000).
export const verifyRegistrationOtp = createAsyncThunk<
    AuthSession,
    string,
    {
        state: { auth: AuthState }
        rejectValue: string
    }
>(
    'auth/verifyRegistrationOtp',
    async (otp, { getState, rejectWithValue }) => {
        // The registrationId from step 1 is read from state, so the OTP page
        // only needs to pass the code. A page refresh loses it (it is not
        // persisted), and the user is asked to sign up again.
        const pending = getState().auth.pendingRegistration

        if (!pending) {
            return rejectWithValue('Registration details are missing. Please sign up again.')
        }

        try {
            return await verifyRegistration(pending.registrationId, otp)
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'OTP verification failed. Please try again.',
            )
        }
    },
)

// ============================================
// LOGOUT THUNK
// ============================================

// Clears the browser session and Redux authentication state.
export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async () => {
        // Clear locally first so the UI never shows a stale session.
        const hadToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
        clearStoredSession()

        // Fire-and-forget: logout does not wait for the server.
        if (hadToken) {
            void logoutSession()
        }
    },
)

// ============================================
// AUTH SLICE
// ============================================

const authSlice = createSlice({
    name: 'auth',
    initialState,

    reducers: {
        // Updates the authenticated session after direct API login.
        setAuthSession: (
            state,
            action: PayloadAction<AuthSession>,
        ) => {
            state.user = action.payload.user
            state.token = action.payload.token
            state.isAuthenticated = true
            state.loginStatus = 'succeeded'
            state.loginError = null
        },

        // Keeps the stored user in sync after a profile update.
        updateAuthUser: (state, action: PayloadAction<AuthUser>) => {
            state.user = action.payload

            if (state.token) {
                storeSession(state.token, action.payload)
            }
        },

        // Registration and OTP
        setPendingRegistration: (
            state,
            action: PayloadAction<PendingRegistration>,
        ) => {
            state.pendingRegistration = action.payload
            state.otpVerified = false
            state.registrationStatus = 'idle'
            state.registrationError = null
        },

        clearPendingRegistration: (state) => {
            state.pendingRegistration = null
            state.otpVerified = false
            state.registrationStatus = 'idle'
            state.registrationError = null
        },

        // Clears Redux authentication state.
        // Also dispatched by the API layer when a request returns 401
        // (see setUnauthorizedHandler in store.ts).
        clearAuthSession: (state) => {
            state.user = null
            state.token = null
            state.isAuthenticated = false
            state.loginStatus = 'idle'
            state.loginError = null
        },
    },

    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loginStatus = 'loading'
                state.loginError = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.user = action.payload.user
                state.token = action.payload.token
                state.isAuthenticated = true
                state.loginStatus = 'succeeded'
                state.loginError = null
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loginStatus = 'failed'
                state.loginError =
                    action.payload || 'Login failed.'
            })

            // Registration
            .addCase(registerUser.pending, (state) => {
                state.registrationStatus = 'loading'
                state.registrationError = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.pendingRegistration = action.payload
                state.otpVerified = false
                state.registrationStatus = 'idle'
                state.registrationError = null
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.registrationStatus = 'failed'
                state.registrationError =
                    action.payload || 'Registration failed.'
            })

            // OTP verification establishes the session.
            .addCase(verifyRegistrationOtp.pending, (state) => {
                state.registrationStatus = 'loading'
                state.registrationError = null
            })
            .addCase(verifyRegistrationOtp.fulfilled, (state, action) => {
                state.user = action.payload.user
                state.token = action.payload.token
                state.isAuthenticated = true
                state.pendingRegistration = null
                state.otpVerified = true
                state.registrationStatus = 'succeeded'
                state.registrationError = null
            })
            .addCase(verifyRegistrationOtp.rejected, (state, action) => {
                state.registrationStatus = 'failed'
                state.registrationError =
                    action.payload || 'OTP verification failed.'
            })

            // Logout
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null
                state.token = null
                state.isAuthenticated = false
                state.loginStatus = 'idle'
                state.loginError = null
            })
    },
})

// ============================================
// ACTION EXPORTS
// ============================================

export const {
    setAuthSession,
    setPendingRegistration,
    updateAuthUser,
    clearPendingRegistration,
    clearAuthSession,
} = authSlice.actions

export default authSlice.reducer
