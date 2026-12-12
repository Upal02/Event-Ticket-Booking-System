
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import {
    registerAccount,
    type AuthUser,
} from '../services/authService'

export type UserRole = 'CUSTOMER' | 'VENDOR'

export interface RegistrationData {
    fullName: string
    email: string
    phone: string
    password: string
    role: UserRole
    businessName?: string
}

interface AuthState {
    pendingRegistration: RegistrationData | null
    otpVerified: boolean
    registrationStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
    registrationError: string | null
}

const initialState: AuthState = {
    pendingRegistration: null,
    otpVerified: false,
    registrationStatus: 'idle',
    registrationError: null,
}

// Register only after the frontend OTP check succeeds.
export const registerUser = createAsyncThunk<
    AuthUser,
    RegistrationData,
    {
        state: { auth: AuthState }
        rejectValue: string
    }
>(
    'auth/registerUser',
    async (registrationData, { getState, rejectWithValue }) => {
        const { auth } = getState()

        if (!auth.otpVerified) {
            return rejectWithValue('Please verify your OTP first.')
        }

        if (!auth.pendingRegistration) {
            return rejectWithValue('Registration details are missing.')
        }

        const requestData = {
            accountType: registrationData.role,
            fullName: registrationData.fullName,
            email: registrationData.email,
            phone: registrationData.phone,
            password: registrationData.password,
            confirmPassword: registrationData.password,
            ...(registrationData.role === 'VENDOR'
                ? { businessName: registrationData.businessName }
                : {}),
        }

        try {
            return await registerAccount(requestData)
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Registration failed. Please try again.'
            )
        }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setPendingRegistration: (
            state,
            action: PayloadAction<RegistrationData>
        ) => {
            state.pendingRegistration = action.payload
            state.otpVerified = false
            state.registrationStatus = 'idle'
            state.registrationError = null
        },

        verifyRegistrationOtp: (state) => {
            state.otpVerified = true
        },

        clearPendingRegistration: (state) => {
            state.pendingRegistration = null
            state.otpVerified = false
            state.registrationStatus = 'idle'
            state.registrationError = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.registrationStatus = 'loading'
                state.registrationError = null
            })
            .addCase(registerUser.fulfilled, (state) => {
                state.pendingRegistration = null
                state.otpVerified = false
                state.registrationStatus = 'succeeded'
                state.registrationError = null
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.registrationStatus = 'failed'
                state.registrationError =
                    action.payload || 'Registration failed.'
            })
    },
})

export const {
    setPendingRegistration,
    verifyRegistrationOtp,
    clearPendingRegistration,
} = authSlice.actions

export default authSlice.reducer
