
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'

function AdminLogin() {
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        setMessage(
            'Administrator authentication will be connected to the backend later.'
        )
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
                    className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30"
                >
                    Administrator Sign In
                </button>

                {message && (
                    <p
                        role="status"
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
                to="/"
                className="block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
            >
                <span className="text-[#E05268]">←</span> Back to Customer Login
            </Link>

        </AuthLayout>
    )
}

export default AdminLogin
