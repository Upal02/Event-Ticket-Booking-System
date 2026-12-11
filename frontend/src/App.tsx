
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
    Link,
} from 'react-router-dom'

import CursorGlow from './components/common/CursorGlow'

import CustomerLogin from './pages/login/CustomerLogin'
import VendorLogin from './pages/login/VendorLogin'
import AdminLogin from './pages/login/AdminLogin'

import CustomerSignup from './pages/signup/CustomerSignup'
import VendorSignup from './pages/signup/VendorSignup'

import CustomerDashboard from './pages/customer/CustomerDashboard'

function ForgotPasswordPage() {
    return (
        <main className="flex min-h-dvh items-center justify-center bg-[#0B0B10] px-4 text-[#F5F0F1]">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">

                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#E05268]">
                    Account Recovery
                </p>

                <h1 className="text-2xl font-bold">
                    Forgot Password?
                </h1>

                <p className="mt-3 text-sm leading-6 text-[#998A90]">
                    Password recovery will be implemented when we connect
                    the authentication backend.
                </p>

                <Link
                    to="/"
                    className="mt-7 inline-block rounded-xl bg-[#B4233B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#E05268]"
                >
                    Back to Customer Login
                </Link>

            </div>
        </main>
    )
}

function App() {
    return (
        <BrowserRouter>
            <CursorGlow>
                <Routes>

                    {/* Customer authentication routes */}
                    <Route path="/" element={<CustomerLogin />} />

                    <Route
                        path="/signup/customer"
                        element={<CustomerSignup />}
                    />

                    {/* Customer dashboard */}
                    <Route
                        path="/customer"
                        element={<CustomerDashboard />}
                    />

                    {/* Vendor routes */}
                    <Route
                        path="/login/vendor"
                        element={<VendorLogin />}
                    />

                    <Route
                        path="/signup/vendor"
                        element={<VendorSignup />}
                    />

                    {/* Admin route */}
                    <Route
                        path="/login/admin"
                        element={<AdminLogin />}
                    />

                    {/* Password recovery */}
                    <Route
                        path="/forgot-password"
                        element={<ForgotPasswordPage />}
                    />

                    {/* Unknown routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>
            </CursorGlow>
        </BrowserRouter>
    )
}

export default App
