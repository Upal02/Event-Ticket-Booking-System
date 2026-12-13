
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

export function useCity(): CityContextType {
    const context = useContext(CityContext)

    if (!context) {
        throw new Error('useCity must be used inside a CityProvider')
    }

    return context
}
