
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react'

import { cities, type City } from '../data/cities'

interface CityContextType {
    selectedCity: City | null
    selectCity: (city: City) => void
    clearCity: () => void
}

const CityContext = createContext<CityContextType | undefined>(
    undefined
)

const STORAGE_KEY = 'eventspace_selected_city'

interface CityProviderProps {
    children: ReactNode
}

export function CityProvider({ children }: CityProviderProps) {
    const [selectedCity, setSelectedCity] = useState<City | null>(() => {
        const savedCityId = localStorage.getItem(STORAGE_KEY)

        return (
            cities.find((city) => city.id === savedCityId) ?? null
        )
    })

    useEffect(() => {
        if (selectedCity) {
            localStorage.setItem(STORAGE_KEY, selectedCity.id)
        } else {
            localStorage.removeItem(STORAGE_KEY)
        }
    }, [selectedCity])

    const selectCity = (city: City) => {
        setSelectedCity(city)
    }

    const clearCity = () => {
        setSelectedCity(null)
    }

    return (
        <CityContext.Provider
            value={{
                selectedCity,
                selectCity,
                clearCity,
            }}
        >
            {children}
        </CityContext.Provider>
    )
}

export function useCity() {
    const context = useContext(CityContext)

    if (!context) {
        throw new Error(
            'useCity must be used inside a CityProvider'
        )
    }

    return context
}
