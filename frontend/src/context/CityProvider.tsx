
import { useEffect, type ReactNode } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import type { RootState, AppDispatch } from '../store/store'
import {
    selectCity,
    clearSelectedCity,
    CITY_STORAGE_KEY,
} from '../store/citySlice'
import type { City } from '../types/customer/city'
import { CityContext } from './CityContext'

interface CityProviderProps {
    children: ReactNode
}

// Reads the selected city from Redux, keeps it saved in localStorage and
// exposes select/clear helpers through CityContext.
export function CityProvider({ children }: CityProviderProps) {
    const dispatch = useDispatch<AppDispatch>()

    const selectedCity = useSelector(
        (state: RootState) => state.city.selectedCity
    )

    // Persist the selected city (restored by citySlice on startup).
    useEffect(() => {
        if (selectedCity) {
            localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify(selectedCity))
        } else {
            localStorage.removeItem(CITY_STORAGE_KEY)
        }
    }, [selectedCity])

    const handleSelectCity = (city: City) => {
        dispatch(selectCity(city))
    }

    const handleClearCity = () => {
        dispatch(clearSelectedCity())
    }

    return (
        <CityContext.Provider
            value={{
                selectedCity,
                selectCity: handleSelectCity,
                clearCity: handleClearCity,
            }}
        >
            {children}
        </CityContext.Provider>
    )
}
