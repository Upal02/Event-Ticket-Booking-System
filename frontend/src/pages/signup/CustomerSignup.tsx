// Customer sign-up, step 1 of 2. Sends the details to the backend, which
// holds them as a pending registration, then moves to the OTP page.

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'

import AuthLayout from '../../components/auth/AuthLayout'
import IndianPhoneInput from '../../components/common/IndianPhoneInput'

import type { AppDispatch } from '../../store/store'
import { registerUser } from '../../store/authSlice'
import { ROUTES } from '../../routes/routePaths'

function CustomerSignup() {
    const [phone, setPhone] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('')

        const formData = new FormData(event.currentTarget)

        const password = formData.get('password')
        const confirmPassword = formData.get('confirmPassword')

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.')
            return
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            setMessage('Please enter a valid Indian mobile number.')
            return
        }

        setIsSubmitting(true)

        try {
            // The backend validates the details and holds them until OTP verification.
            await dispatch(
                registerUser({
                        fullName: String(formData.get('fullName')).trim(),
                        email: String(formData.get('email')).trim(),
                        phone: `+91${phone}`,
                        password: String(password),
                        role: 'CUSTOMER',
                    })
            ).unwrap()

            navigate(ROUTES.auth.verifyOtp)
        } catch (error) {
            setMessage(
                typeof error === 'string'
                    ? error
                    : 'Registration failed. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthLayout
            portalName="Customer Registration"
            heading="Create your account"
            description="Join EVENTSPACE and discover your next unforgettable experience."
        >
            <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                    <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Full Name
                    </label>

                    <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <div>
                    <label htmlFor="customer-email" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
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

                <IndianPhoneInput
                    id="customer-phone"
                    value={phone}
                    onChange={setPhone}
                />

                <div>
                    <label htmlFor="customer-password" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Password
                    </label>

                    <input
                        id="customer-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <div>
                    <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Confirm Password
                    </label>

                    <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <label className="flex items-center gap-2 text-sm text-[#998A90]">
                    <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={(event) => setShowPassword(event.target.checked)}
                        className="accent-[#B4233B]"
                    />
                    Show passwords
                </label>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30"
                >
                    {isSubmitting ? 'Submitting...' : 'Create Account'}
                </button>

                {message && (
                    <p role="status" className="text-center text-sm text-[#F0B8C1]">
                        {message}
                    </p>
                )}
            </form>

            <p className="mt-7 text-center text-sm text-[#998A90]">
                Already have an account?{' '}
                <Link to="/" className="font-semibold text-[#E05268] hover:text-[#F0B8C1]">
                    Sign In
                </Link>
            </p>

            <p className="mt-4 text-center text-sm text-[#998A90]">
                Organising events?{' '}
                <Link to="/signup/vendor" className="font-semibold text-[#E05268] hover:text-[#F0B8C1]">
                    Register as a Vendor
                </Link>
            </p>
        </AuthLayout>
    )
}

export default CustomerSignup
