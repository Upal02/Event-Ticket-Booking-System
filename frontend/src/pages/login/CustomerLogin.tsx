// Customer login page. Users can sign in with email or Indian mobile number.
// Login goes through loginAccount (Axios), which saves the session to
// localStorage; ProtectedRoute then syncs that session into Redux, so this
// page intentionally does not dispatch to the store.

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import AuthLayout from '../../components/auth/AuthLayout'
import { loginAccount } from '../../services/authService'
import { ROUTES } from '../../routes/routePaths'

type LoginMethod = 'email' | 'phone'

function CustomerLogin() {
    const [showPassword, setShowPassword] = useState(false)
    const [loginMethod, setLoginMethod] = useState<LoginMethod>('email')
    const [phone, setPhone] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const navigate = useNavigate()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('')

        if (loginMethod === 'phone' && !/^[6-9]\d{9}$/.test(phone)) {
            setMessage('Please enter a valid Indian mobile number.')
            return
        }

        const formData = new FormData(event.currentTarget)

        // The backend expects phone numbers in +91XXXXXXXXXX form.
        const identity =
            loginMethod === 'email'
                ? String(formData.get('email')).trim()
                : `+91${phone}`

        const password = String(formData.get('password') ?? '')

        setIsSubmitting(true)

        try {
            // accountType limits the login to customer accounts only.
            await loginAccount({
                accountType: 'CUSTOMER',
                identity,
                password,
            })

            navigate(ROUTES.customer.cities, { replace: true })
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Login failed. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthLayout
            portalName="Customer Portal"
            heading="Welcome back!"
            description="Sign in to discover events and manage your bookings."
        >
            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Login method */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/[0.04] p-1">
                    <button
                        type="button"
                        onClick={() => {
                            setLoginMethod('email')
                            setMessage('')
                        }}
                        className={`rounded-lg py-2.5 text-sm font-medium transition ${
                            loginMethod === 'email'
                                ? 'bg-[#B4233B] text-white'
                                : 'text-[#998A90] hover:text-white'
                        }`}
                    >
                        Email Address
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setLoginMethod('phone')
                            setMessage('')
                        }}
                        className={`rounded-lg py-2.5 text-sm font-medium transition ${
                            loginMethod === 'phone'
                                ? 'bg-[#B4233B] text-white'
                                : 'text-[#998A90] hover:text-white'
                        }`}
                    >
                        Mobile Number
                    </button>
                </div>

                {/* Email or phone */}
                {loginMethod === 'email' ? (
                    <div>
                        <label
                            htmlFor="customer-email"
                            className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                        >
                            Email Address
                        </label>

                        <input
                            id="customer-email"
                            name="email"
                            type="email"
                            placeholder="Enter your email address"
                            autoComplete="email"
                            required
                            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                        />
                    </div>
                ) : (
                    <div>
                        <label
                            htmlFor="customer-phone"
                            className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                        >
                            Mobile Number
                        </label>

                        <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] focus-within:border-[#B4233B] focus-within:ring-2 focus-within:ring-[#B4233B]/20">
                            <span className="flex items-center border-r border-white/10 px-4 text-sm font-medium text-[#F0B8C1]">
                                +91
                            </span>

                            <input
                                id="customer-phone"
                                name="phone"
                                type="tel"
                                inputMode="numeric"
                                placeholder="10-digit mobile number"
                                autoComplete="tel-national"
                                value={phone}
                                onChange={(event) =>
                                    setPhone(
                                        event.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 10)
                                    )
                                }
                                pattern="[6-9][0-9]{9}"
                                title="Enter a valid 10-digit Indian mobile number."
                                maxLength={10}
                                required
                                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-[#998A90]"
                            />
                        </div>
                    </div>
                )}

                {/* Password */}
                <div>
                    <label
                        htmlFor="customer-password"
                        className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                    >
                        Password
                    </label>

                    <div className="relative">
                        <input
                            id="customer-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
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

                <div className="flex justify-end">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-[#E05268] hover:text-[#F0B8C1]"
                    >
                        Forgot password?
                    </Link>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSubmitting ? 'Signing In...' : 'Sign In'}
                </button>

                {message && (
                    <p role="alert" className="text-center text-sm text-[#F0B8C1]">
                        {message}
                    </p>
                )}
            </form>

            <p className="mt-7 text-center text-sm text-[#998A90]">
                Don't have an account?{' '}
                <Link
                    to="/signup/customer"
                    className="font-semibold text-[#E05268] hover:text-[#F0B8C1]"
                >
                    Create Account
                </Link>
            </p>

            <div className="my-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs uppercase tracking-widest text-[#998A90]">
                    Other portals
                </span>
                <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="space-y-3">
                <Link
                    to="/login/vendor"
                    className="block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
                >
                    Are you an event organiser?{' '}
                    <span className="font-semibold text-[#E05268]">Vendor Portal</span>
                </Link>

                <Link
                    to="/login/admin"
                    className="block rounded-xl border border-[#B4233B]/40 bg-[#B4233B]/[0.10] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#E05268]/70 hover:bg-[#B4233B]/[0.16]"
                >
                    Platform Administrator?{' '}
                    <span className="font-semibold text-[#E05268]">Admin Login</span>
                </Link>
            </div>
        </AuthLayout>
    )
}

export default CustomerLogin
