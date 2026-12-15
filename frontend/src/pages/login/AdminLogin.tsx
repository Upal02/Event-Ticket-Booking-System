// Administrator login. Admins sign in with email or username. This page
// calls the login endpoint with fetch and, after a successful ADMIN login,
// stores the session and updates Redux itself.

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'

import AuthLayout from '../../components/auth/AuthLayout'
import { setAuthSession } from '../../store/authSlice'
import type { AppDispatch } from '../../store/store'
import type { AuthUser } from '../../services/authService'
import { ROUTES } from '../../routes/routePaths'

interface LoginApiResponse {
    success?: boolean
    message?: string
    errors?: string[]
    data?: {
        token?: string
        user?: AuthUser
    }
}

function AdminLogin() {
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('')

        const formData = new FormData(event.currentTarget)

        const identity = String(formData.get('identity') ?? '').trim()
        const password = String(formData.get('password') ?? '')

        if (!identity || !password) {
            setMessage('Please enter your email/username and password.')
            return
        }

        setIsSubmitting(true)

        try {
            const baseURL =
                import.meta.env.VITE_API_BASE_URL ||
                'http://localhost:5000/api'

            const response = await fetch(
                `${baseURL.replace(/\/$/, '')}/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        accountType: 'ADMIN',
                        identity,
                        password,
                    }),
                },
            )

            const responseData =
                await response.json().catch(() => null) as LoginApiResponse | null

            if (!response.ok || !responseData?.success) {
                throw new Error(
                    responseData?.errors?.join(' ') ||
                    responseData?.message ||
                    `Login failed. Server returned ${response.status}.`,
                )
            }

            const token = responseData.data?.token
            const user = responseData.data?.user

            if (!token || !user) {
                throw new Error('Invalid authentication response from server.')
            }

            // Defence in depth: the backend already filters by accountType.
            if (user.role !== 'ADMIN') {
                throw new Error(
                    'This account is not authorized to access the administrator portal.',
                )
            }

            // Persist the authenticated session.
            localStorage.setItem('eventspace_token', token)
            localStorage.setItem('eventspace_user', JSON.stringify(user))

            // Update the existing Redux authentication state.
            dispatch(
                setAuthSession({
                    token,
                    user,
                }),
            )

            // Redirect to the administrator dashboard.
            navigate(ROUTES.admin.dashboard, { replace: true })

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Login failed. Please try again.',
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthLayout
            portalName="Administrator Portal"
            heading="Platform administration"
            description="Sign in to manage customers, vendors, events and platform operations."
        >
            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Email or username */}
                <div>
                    <label
                        htmlFor="admin-identity"
                        className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                    >
                        Email Address / Username
                    </label>

                    <input
                        id="admin-identity"
                        name="identity"
                        type="text"
                        placeholder="Enter your admin email or username"
                        autoComplete="username"
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                {/* Password */}
                <div>
                    <label
                        htmlFor="admin-password"
                        className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                    >
                        Password
                    </label>

                    <div className="relative">
                        <input
                            id="admin-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your administrator password"
                            autoComplete="current-password"
                            required
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 pr-20 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((previous) => !previous)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#E05268] hover:text-[#F0B8C1]"
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {/* Forgot password */}
                <div className="flex justify-end">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-[#E05268] transition hover:text-[#F0B8C1]"
                    >
                        Forgot password?
                    </Link>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSubmitting ? 'Signing In...' : 'Administrator Sign In'}
                </button>

                {message && (
                    <p
                        role="alert"
                        className="text-center text-sm text-[#F0B8C1]"
                    >
                        {message}
                    </p>
                )}
            </form>

            {/* Restricted access notice */}
            <div className="my-8 rounded-xl border border-[#B4233B]/30 bg-[#B4233B]/[0.07] p-4">
                <p className="text-sm font-semibold text-[#F0B8C1]">
                    Restricted access
                </p>

                <p className="mt-2 text-xs leading-5 text-[#998A90]">
                    Administrator accounts are provisioned through a controlled process.
                    Public administrator registration is not available.
                </p>
            </div>

            {/* Back to Customer Login */}
            <Link
                to={ROUTES.customer.login}
                className="block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
            >
                <span className="text-[#E05268]">←</span> Back to Customer Login
            </Link>

        </AuthLayout>
    )
}

export default AdminLogin
