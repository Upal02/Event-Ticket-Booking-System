/**
 * Authentication API calls and local session persistence.
 *
 * The session is a JWT plus the user object, both kept in localStorage so a
 * page refresh does not log the user out. The Redux authSlice reads them on
 * start-up; api.ts attaches the token to every request.
 */
import api, {
    getApiErrorMessage,
    request,
    TOKEN_STORAGE_KEY,
    USER_STORAGE_KEY,
} from './api'

// Roles permitted to authenticate with the platform.
export type AccountType = 'CUSTOMER' | 'VENDOR' | 'ADMIN'

// Public registration remains restricted to customers and vendors.
export type RegistrationAccountType = 'CUSTOMER' | 'VENDOR'

export interface AuthUser {
    id: string
    fullName: string
    email: string
    phone: string
    role: AccountType
    createdAt?: string
    updatedAt?: string
    username?: string | null
    status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
    vendorProfile?: {
        businessName: string
        businessDescription?: string | null
    } | null
}

export interface RegistrationRequest {
    accountType: RegistrationAccountType
    fullName: string
    email: string
    phone: string
    password: string
    confirmPassword: string
    businessName?: string
}

export interface LoginCredentials {
    accountType: AccountType
    identity: string
    password: string
}

// Returned by POST /auth/register: details are held until OTP verification.
export interface PendingRegistrationResponse {
    registrationId: string
    email: string
    accountType: RegistrationAccountType
    otpExpiresAt: string
}

interface LoginResponse {
    success: boolean
    message: string
    data: {
        token: string
        user: AuthUser
    }
}

// Persists the authenticated session under the agreed storage keys.
export const storeSession = (token: string, user: AuthUser): void => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

// Sign-up step 1: the backend validates and holds the registration.
export const registerAccount = (
    registrationData: RegistrationRequest
): Promise<PendingRegistrationResponse> =>
    request<PendingRegistrationResponse>(
        api.post('/auth/register', registrationData)
    )

// Sign-up step 2: the backend verifies the OTP (development OTP: 0000),
// creates the account and returns a session.
export const verifyRegistration = async (
    registrationId: string,
    otp: string
): Promise<{ token: string; user: AuthUser }> => {
    const session = await request<{ token: string; user: AuthUser }>(
        api.post('/auth/verify-otp', { registrationId, otp })
    )

    storeSession(session.token, session.user)
    return session
}

// Session restoration: fetches the current user for the stored token.
export const fetchCurrentUser = async (): Promise<AuthUser> =>
    (await request<{ user: AuthUser }>(api.get('/auth/me'))).user

// Authenticates a customer, vendor or administrator.
// The backend must authorize the requested account type.
// Uses api.post directly rather than request() so it can also check the
// returned role against the portal the user logged in from.
export const loginAccount = async (
    credentials: LoginCredentials
): Promise<{ token: string; user: AuthUser }> => {
    try {
        const response = await api.post<LoginResponse>(
            '/auth/login',
            credentials
        )

        if (!response.data.success) {
            throw new Error(response.data.message || 'Login failed.')
        }

        const { token, user } = response.data.data

        if (user.role !== credentials.accountType) {
            throw new Error('The authenticated account type does not match the requested portal.')
        }

        storeSession(token, user)

        return { token, user }
    } catch (error) {
        throw new Error(getApiErrorMessage(error), { cause: error })
    }
}

// Notifies the backend (best effort) before the session is cleared.
export const logoutSession = async (): Promise<void> => {
    try {
        await api.post('/auth/logout')
    } catch {
        // Stateless JWT: clearing the local session is sufficient.
    }
}

// Clears the persisted authentication session.
export const clearStoredSession = (): void => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
}
