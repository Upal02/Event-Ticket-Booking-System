// React context for the customer's selected city. The value itself lives in
// Redux (citySlice); CityProvider bridges it into this context so components
// can simply call useCity().
import { createContext, useContext } from 'react'
import type { City } from '../types/customer/city'

export interface CityContextType {
    selectedCity: City | null
    selectCity: (city: City) => void
    clearCity: () => void
}

export const CityContext = createContext<CityContextType | undefined>(
    undefined
)

// Throws if used outside <CityProvider>, which catches wiring mistakes early.
export function useCity(): CityContextType {
    const context = useContext(CityContext)

    if (!context) {
        throw new Error('useCity must be used inside a CityProvider')
    }

    return context
}
