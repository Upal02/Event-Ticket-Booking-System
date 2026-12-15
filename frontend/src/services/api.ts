/**
 * Shared Axios client and helpers for talking to the EVENTSPACE backend.
 *
 * Every other service module (authService, customerService, vendorService,
 * adminService) builds on the `api` instance and the `request` helper here,
 * so authentication headers, error messages and session expiry are handled
 * in one place.
 */
import axios, { type AxiosError } from 'axios'

// ============================================
// SESSION STORAGE KEYS
// ============================================

export const TOKEN_STORAGE_KEY = 'eventspace_token'
export const USER_STORAGE_KEY = 'eventspace_user'

// ============================================
// AXIOS INSTANCE
// ============================================

// Configured per environment via VITE_API_BASE_URL. Trailing slashes are
// stripped so paths like '/events' join cleanly.
export const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
})

// ============================================
// ERROR HANDLING
// ============================================

// Standard backend error body: { success: false, message, errors? }
export interface ApiErrorResponse {
    success?: boolean
    message?: string
    errors?: string[]
}

// Converts any API failure into a readable message.
// Priority: field validation errors, then the server's message, then
// network/timeout explanations, then a generic fallback.
export const getApiErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const responseData = error.response?.data

        if (responseData?.errors?.length) {
            return responseData.errors.join(' ')
        }

        if (responseData?.message) {
            return responseData.message
        }

        if (error.code === 'ECONNABORTED') {
            return 'The server took too long to respond. Please try again.'
        }

        if (!error.response) {
            return 'Unable to connect to the server. Please check your connection.'
        }

        return `Request failed with status ${error.response.status}. Please try again.`
    }

    if (error instanceof Error) {
        return error.message
    }

    return 'An unexpected error occurred.'
}

// ============================================
// UNAUTHORIZED HANDLING
// ============================================

// Registered by the store so this module never imports Redux (avoids a cycle).
let unauthorizedHandler: (() => void) | null = null

export const setUnauthorizedHandler = (handler: () => void): void => {
    unauthorizedHandler = handler
}

// ============================================
// INTERCEPTORS
// ============================================

// Attach the stored JWT to API requests.
api.interceptors.request.use(
    (config) => {
        const token =
            typeof window !== 'undefined'
                ? localStorage.getItem(TOKEN_STORAGE_KEY)
                : null

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => Promise.reject(error),
)

// A 401 on an authenticated request means the token is expired or invalid:
// end the session. A 401 without a token (e.g. wrong login password) is
// passed through to the caller unchanged.
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
        const sentToken = Boolean(error.config?.headers?.Authorization)

        if (error.response?.status === 401 && sentToken) {
            localStorage.removeItem(TOKEN_STORAGE_KEY)
            localStorage.removeItem(USER_STORAGE_KEY)
            unauthorizedHandler?.()
        }

        return Promise.reject(error)
    },
)

// Standard API envelope: { success, message, data }
interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
}

// Unwraps the envelope and converts failures into readable Errors.
// Usage: const { events } = await request<{ events: Event[] }>(api.get('/events'))
// Callers can show error.message directly; the original Axios error is kept
// as error.cause.
export async function request<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
    try {
        const response = await promise
        return response.data.data
    } catch (error) {
        throw new Error(getApiErrorMessage(error), { cause: error })
    }
}

export default api
