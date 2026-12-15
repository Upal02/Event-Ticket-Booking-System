// Avatar button (customer initials) that opens the profile page.
// Renders nothing unless a customer session is stored.

import { useNavigate } from 'react-router-dom'
import type { AuthUser } from '../../services/authService'
import { ROUTES } from '../../routes/routePaths'

// Reads the stored user directly from localStorage (key matches
// USER_STORAGE_KEY in services/api.ts).
function getCustomer(): AuthUser | null {
    try {
        const storedUser = localStorage.getItem('eventspace_user')

        if (!storedUser) return null

        const user = JSON.parse(storedUser) as AuthUser

        if (user.role !== 'CUSTOMER') return null

        return user
    } catch {
        return null
    }
}

function CustomerProfileButton() {
    const navigate = useNavigate()
    const customer = getCustomer()

    if (!customer) return null

    const initials = customer.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('')

    return (
        <button
            type="button"
            onClick={() => navigate(ROUTES.customer.profile)}
            aria-label={`Open profile for ${customer.fullName}`}
            className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-1.5 pr-3 transition hover:border-[#E05268]/50 hover:bg-white/[0.09] sm:gap-3 sm:pr-4"
        >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#B4233B] to-[#E05268] text-xs font-bold text-white shadow-lg shadow-[#B4233B]/20">
                {initials || 'U'}
            </span>

            <span className="max-w-28 truncate text-sm font-semibold text-[#F5F0F1] sm:max-w-36">
                {customer.fullName}
            </span>
        </button>
    )
}

export default CustomerProfileButton
