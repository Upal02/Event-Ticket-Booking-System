// Shared two-panel layout for the login and sign-up pages: brand panel plus
// a form area. Pages pass their own form as children.

import type { ReactNode } from 'react'

interface AuthLayoutProps {
    portalName: string
    heading: string
    description: string
    children: ReactNode
}

function AuthLayout({
    portalName,
    heading,
    description,
    children,
}: AuthLayoutProps) {
    return (
        <main className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#0B0B10] px-4 py-10 text-[#F5F0F1]">

            {/* Background lighting */}
            <div className="pointer-events-none fixed -left-40 -top-40 h-96 w-96 rounded-full bg-[#B4233B]/20 blur-[120px]" />
            <div className="pointer-events-none fixed -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#7A1930]/20 blur-[120px]" />

            <div className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-2xl shadow-black/40 backdrop-blur-xl lg:grid-cols-2">

                {/* Branding section */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#35101D] via-[#191016] to-[#0B0B10] p-12 lg:flex">

                    <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-[#B4233B]/20 blur-[90px]" />

                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B4233B] text-xl font-bold">
                            E
                        </div>

                        <span className="text-xl font-bold tracking-widest">
                            EVENT<span className="text-[#E05268]">SPACE</span>
                        </span>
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

                {/* Authentication content */}
                <section className="flex min-w-0 items-center justify-center p-6 sm:p-10 lg:p-12">
                    <div className="w-full max-w-md">

                        {/* Mobile branding */}
                        <div className="mb-8 flex items-center gap-3 lg:hidden">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B4233B] font-bold">
                                E
                            </div>

                            <span className="font-bold tracking-widest">
                                EVENT<span className="text-[#E05268]">SPACE</span>
                            </span>
                        </div>

                        <div className="mb-8">
                            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#E05268]">
                                {portalName}
                            </p>

                            <h2 className="text-3xl font-bold sm:text-4xl">
                                {heading}
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#998A90]">
                                {description}
                            </p>
                        </div>

                        {children}

                        <p className="mt-10 text-center text-xs text-[#665B61]">
                            © 2026 Event Ticket Booking System
                        </p>
                    </div>
                </section>
            </div>
        </main>
    )
}

export default AuthLayout
