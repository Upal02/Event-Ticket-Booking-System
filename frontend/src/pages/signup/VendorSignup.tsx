// Vendor sign-up, step 1 of 2. Sends the details to the backend, which
// holds them as a pending registration, then moves to the OTP page.

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'

import AuthLayout from '../../components/auth/AuthLayout'
import IndianPhoneInput from '../../components/common/IndianPhoneInput'

import type { AppDispatch } from '../../store/store'
import { registerUser } from '../../store/authSlice'
import { ROUTES } from '../../routes/routePaths'

function VendorSignup() {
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
                        fullName: String(formData.get('contactName')).trim(),
                        businessName: String(formData.get('businessName')).trim(),
                        email: String(formData.get('email')).trim(),
                        phone: `+91${phone}`,
                        password: String(password),
                        role: 'VENDOR',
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
            portalName="Vendor Registration"
            heading="Become an event organiser"
            description="Create your vendor account and start bringing amazing events to life."
        >
            <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                    <label htmlFor="businessName" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Business / Organisation Name
                    </label>

                    <input
                        id="businessName"
                        name="businessName"
                        type="text"
                        placeholder="Enter your organisation name"
                        autoComplete="organization"
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <div>
                    <label htmlFor="contactName" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Contact Person
                    </label>

                    <input
                        id="contactName"
                        name="contactName"
                        type="text"
                        placeholder="Enter contact person's name"
                        autoComplete="name"
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <div>
                    <label htmlFor="vendor-email" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Business Email
                    </label>

                    <input
                        id="vendor-email"
                        name="email"
                        type="email"
                        placeholder="Enter your business email"
                        autoComplete="email"
                        required
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                    />
                </div>

                <IndianPhoneInput
                    id="vendor-phone"
                    value={phone}
                    onChange={setPhone}
                />

                <div>
                    <label htmlFor="vendor-password" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Password
                    </label>

                    <input
                        id="vendor-password"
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
                    <label htmlFor="vendor-confirm-password" className="mb-2 block text-sm font-medium text-[#D8C8CC]">
                        Confirm Password
                    </label>

                    <input
                        id="vendor-confirm-password"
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
                    {isSubmitting ? 'Submitting...' : 'Create Vendor Account'}
                </button>

                {message && (
                    <p role="status" className="text-center text-sm text-[#F0B8C1]">
                        {message}
                    </p>
                )}
            </form>

            <Link
                to="/login/vendor"
                className="mt-7 block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
            >
                Already registered?{' '}
                <span className="font-semibold text-[#E05268]">
                    Vendor Sign In →
                </span>
            </Link>

            <Link
                to="/"
                className="mt-3 block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
            >
                <span className="text-[#E05268]">←</span> Back to Customer Login
            </Link>
        </AuthLayout>
    )
}

export default VendorSignup
