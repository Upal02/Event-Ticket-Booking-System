
import axios from 'axios'
import api from './api'

export type AccountType = 'CUSTOMER' | 'VENDOR'

export interface AuthUser {
    id: string
    fullName: string
    email: string
    phone: string
    role: AccountType
    createdAt?: string
    updatedAt?: string
    vendorProfile?: {
        businessName: string
    } | null
}

export interface RegistrationRequest {
    accountType: AccountType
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

interface RegistrationResponse {
    success: boolean
    message: string
    data: {
        user: AuthUser
    }
}

interface LoginResponse {
    success: boolean
    message: string
    data: {
        token: string
        user: AuthUser
    }
}

// Convert backend errors into readable messages.
const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return (
            error.response?.data?.message ??
            'Unable to connect to the server. Please try again.'
        )
    }

    if (error instanceof Error) {
        return error.message
    }

    return 'An unexpected error occurred.'
}

// Register a customer or vendor.
export const registerAccount = async (
    registrationData: RegistrationRequest
): Promise<AuthUser> => {
    try {
        const response = await api.post<RegistrationResponse>(
            '/auth/register',
            registrationData
        )

        if (!response.data.success) {
            throw new Error(response.data.message || 'Registration failed.')
        }

        return response.data.data.user
    } catch (error) {
        throw new Error(getErrorMessage(error))
    }
}

// Authenticate a customer or vendor.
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

        localStorage.setItem('eventspace_token', token)
        localStorage.setItem('eventspace_user', JSON.stringify(user))

        return { token, user }
    } catch (error) {
        throw new Error(getErrorMessage(error))
    }
}
