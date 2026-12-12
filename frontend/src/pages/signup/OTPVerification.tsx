
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import AuthLayout from '../../components/auth/AuthLayout'
import type { RootState, AppDispatch } from '../../store/store'

import {
    verifyRegistrationOtp,
    clearPendingRegistration,
    registerUser,
} from '../../store/authSlice'

import { ROUTES } from '../../routes/routePaths'

const DEMO_OTP = '0000'

function OTPVerification() {
    const [otp, setOtp] = useState('')
    const [message, setMessage] = useState('')

    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()

    const {
        pendingRegistration,
        otpVerified,
        registrationStatus,
        registrationError,
    } = useSelector((state: RootState) => state.auth)

    if (!pendingRegistration) {
        return <Navigate to={ROUTES.customer.signup} replace />
    }

    const isSubmitting = registrationStatus === 'loading'

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('')

        if (!otpVerified) {
            if (otp !== DEMO_OTP) {
                setMessage('Invalid OTP. Please enter 0000.')
                return
            }

            dispatch(verifyRegistrationOtp())
        }

        // TEMPORARY DIAGNOSTIC: Inspect the exact Redux registration data.
        

        try {
            await dispatch(registerUser(pendingRegistration)).unwrap()

            const loginPath =
                pendingRegistration.role === 'VENDOR'
                    ? ROUTES.vendor.login
                    : ROUTES.customer.login

            navigate(loginPath, {
                replace: true,
                state: {
                    registrationSuccess: true,
                },
            })
        } catch (error) {
            setMessage(
                typeof error === 'string'
                    ? error
                    : 'Registration failed. Please try again.'
            )
        }
    }

    const handleCancel = () => {
        const signupPath =
            pendingRegistration.role === 'VENDOR'
                ? ROUTES.vendor.signup
                : ROUTES.customer.signup

        dispatch(clearPendingRegistration())
        navigate(signupPath)
    }

    return (
        <AuthLayout
            portalName="Account Verification"
            heading="Verify your account"
            description="Enter the verification code to continue with your registration."
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="text-sm text-[#998A90]">
                        Verification code sent to
                    </p>

                    <p className="mt-2 font-medium text-white">
                        {pendingRegistration.phone}
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="otp"
                        className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                    >
                        Enter OTP
                    </label>

                    <input
                        id="otp"
                        name="otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={4}
                        value={otp}
                        onChange={(event) => {
                            setOtp(
                                event.target.value
                                    .replace(/\D/g, '')
                                    .slice(0, 4)
                            )
                            setMessage('')
                        }}
                        placeholder="0000"
                        required={!otpVerified}
                        disabled={otpVerified || isSubmitting}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center text-2xl font-semibold tracking-[0.8em] text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20 disabled:opacity-60"
                    />
                </div>

                <div className="rounded-xl border border-[#B4233B]/30 bg-[#B4233B]/[0.07] p-3">
                    <p className="text-sm text-[#F0B8C1]">
                        Demo OTP: 0000
                    </p>
                </div>

                {(message || registrationError) && (
                    <p
                        role="alert"
                        className="text-center text-sm text-[#F0B8C1]"
                    >
                        {message || registrationError}
                    </p>
                )}

                {otpVerified && isSubmitting && (
                    <p
                        role="status"
                        className="text-center text-sm text-[#D8C8CC]"
                    >
                        OTP verified. Creating your account...
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSubmitting
                        ? 'Creating Account...'
                        : otpVerified
                            ? 'Try Registration Again'
                            : 'Verify OTP & Create Account'}
                </button>

                <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 disabled:opacity-50"
                >
                    Cancel Registration
                </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#998A90]">
                Already have an account?{' '}
                <Link
                    to={ROUTES.customer.login}
                    className="font-semibold text-[#E05268] hover:text-[#F0B8C1]"
                >
                    Sign In
                </Link>
            </p>
        </AuthLayout>
    )
}

export default OTPVerification
