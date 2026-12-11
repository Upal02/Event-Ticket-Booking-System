import { useState } from 'react'

function CustomerLogin() {
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState('')

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setMessage('Backend authentication will be connected in a later step.')
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-[#F5F0F1]">

            {/* Background lighting */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#B4233B]/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#7A1930]/20 blur-[120px]" />

            <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-2">

                {/* Left section */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#35101D] via-[#191016] to-[#0B0B10] p-12 lg:flex">

                    <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-[#B4233B]/20 blur-[90px]" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B4233B] text-xl font-bold">
                                E
                            </div>
                            <span className="text-xl font-bold tracking-widest">
                                EVENT<span className="text-[#E05268]">SPACE</span>
                            </span>
                        </div>
                    </div>

                    <div className="relative z-10 my-16">
                        <span className="mb-5 inline-block rounded-full border border-[#E05268]/30 bg-[#B4233B]/10 px-4 py-2 text-xs font-medium uppercase tracking-widest text-[#F0B8C1]">
                            Your next experience awaits
                        </span>

                        <h1 className="max-w-md text-5xl font-bold leading-tight">
                            Make memories.
                            <span className="block text-[#E05268]">
                                Not just plans.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-md leading-7 text-[#D8C8CC]">
                            Discover amazing events, experience unforgettable moments
                            and book your next adventure in just a few clicks.
                        </p>

                        <div className="mt-10 flex flex-wrap gap-3">
                            {['Live Music', 'Sports', 'Entertainment'].map((item) => (
                                <span
                                    key={item}
                                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-[#D8C8CC]"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    <p className="relative z-10 text-sm text-[#998A90]">
                        Discover. Book. Experience.
                    </p>
                </section>

                {/* Right section - Login form */}
                <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
                    <div className="w-full max-w-md">

                        {/* Mobile brand */}
                        <div className="mb-10 flex items-center gap-3 lg:hidden">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B4233B] font-bold">
                                E
                            </div>
                            <span className="font-bold tracking-widest">
                                EVENT<span className="text-[#E05268]">SPACE</span>
                            </span>
                        </div>

                        <div className="mb-8">
                            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#E05268]">
                                Customer Portal
                            </p>

                            <h2 className="text-3xl font-bold sm:text-4xl">
                                Welcome back!
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#998A90]">
                                Sign in to discover events and manage your bookings.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                                >
                                    Email Address
                                </label>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email address"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-medium text-[#D8C8CC]"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 pr-20 text-sm text-white outline-none transition placeholder:text-[#998A90] focus:border-[#B4233B] focus:ring-2 focus:ring-[#B4233B]/20"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#E05268] hover:text-[#F0B8C1]"
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                            </div>

                            {/* Forgot password */}
                            <div className="flex justify-end">
                                <a
                                    href="/forgot-password"
                                    className="text-sm text-[#E05268] transition hover:text-[#F0B8C1]"
                                >
                                    Forgot password?
                                </a>
                            </div>

                            {/* Login button */}
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-gradient-to-r from-[#B4233B] to-[#D13A53] py-3.5 font-semibold text-white shadow-lg shadow-[#B4233B]/20 transition hover:-translate-y-0.5 hover:shadow-[#B4233B]/30"
                            >
                                Sign In
                            </button>

                            {message && (
                                <p role="status" className="text-center text-sm text-[#F0B8C1]">
                                    {message}
                                </p>
                            )}
                        </form>

                        {/* Signup */}
                        <p className="mt-7 text-center text-sm text-[#998A90]">
                            Don't have an account?{' '}
                            <a
                                href="/signup"
                                className="font-semibold text-[#E05268] hover:text-[#F0B8C1]"
                            >
                                Create Account
                            </a>
                        </p>

                        {/* Other portals */}
                        <div className="my-8 flex items-center gap-4">
                            <div className="h-px flex-1 bg-white/10" />
                            <span className="text-xs uppercase tracking-widest text-[#998A90]">
                                Other portals
                            </span>
                            <div className="h-px flex-1 bg-white/10" />
                        </div>

                        <div className="space-y-3">
                            <a
                                href="/vendor/login"
                                className="block rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-sm text-[#D8C8CC] transition hover:border-[#B4233B]/50 hover:bg-white/[0.06]"
                            >
                                Are you an event organiser?{' '}
                                <span className="font-semibold text-[#E05268]">
                                    Vendor Portal
                                </span>
                            </a>

                            <a
                                href="/admin/login"
                                className="block text-center text-sm text-[#998A90] transition hover:text-[#E05268]"
                            >
                                Platform Administrator? Admin Login
                            </a>
                        </div>

                        <p className="mt-10 text-center text-xs text-[#665B61]">
                            © 2026 Event Ticket Booking System
                        </p>

                    </div>
                </section>
            </div>
        </main>
    )
}

export default CustomerLogin