// Legacy frontend demo data from before the backend API existed. The app no
// longer imports this module (live data comes from src/services); it is
// kept as reference sample data only. Wishlists are now stored server-side.

const WISHLIST_STORAGE_KEY = 'eventspace_customer_wishlists'

type CustomerWishlists = Record<string, string[]>

function getStoredWishlists(): CustomerWishlists {
    try {
        const stored = localStorage.getItem(WISHLIST_STORAGE_KEY)

        if (!stored) return {}

        const parsed: unknown = JSON.parse(stored)

        return parsed && typeof parsed === 'object'
            ? parsed as CustomerWishlists
            : {}
    } catch {
        return {}
    }
}

function saveWishlists(wishlists: CustomerWishlists) {
    localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlists)
    )
}

export function getWishlistEventIds(userId: string): string[] {
    return getStoredWishlists()[userId] ?? []
}

export function isEventWishlisted(
    userId: string,
    eventId: string
): boolean {
    return getWishlistEventIds(userId).includes(eventId)
}

export function toggleWishlistEvent(
    userId: string,
    eventId: string
): boolean {
    const wishlists = getStoredWishlists()
    const current = wishlists[userId] ?? []

    const alreadySaved = current.includes(eventId)

    wishlists[userId] = alreadySaved
        ? current.filter((id) => id !== eventId)
        : [...current, eventId]

    saveWishlists(wishlists)

    return !alreadySaved
}
