// City state: the list of supported cities (loaded from the API) and the
// city the customer has chosen. The selected city is initialised from
// localStorage so the choice survives page reloads.
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import type { City } from '../types/customer/city'
import { getCities } from '../services/customerService'

interface CityState {
    cities: City[]
    selectedCity: City | null
    loading: boolean
    error: string | null
}

export const CITY_STORAGE_KEY = 'eventspace_selected_city'

// Restores the previously selected city (stored as JSON).
const getSavedCity = (): City | null => {
    if (typeof window === 'undefined') return null

    try {
        const saved = JSON.parse(localStorage.getItem(CITY_STORAGE_KEY) ?? 'null') as City | null
        return saved?.id && saved.name ? saved : null
    } catch {
        return null
    }
}

const initialState: CityState = {
    cities: [],
    selectedCity: getSavedCity(),
    loading: false,
    error: null,
}

// Supported cities come from the backend.
export const fetchCities = createAsyncThunk<City[], void, { rejectValue: string }>(
    'city/fetchCities',
    async (_, { rejectWithValue }) => {
        try {
            return await getCities()
        } catch (error) {
            return rejectWithValue(
                error instanceof Error ? error.message : 'Unable to load cities.',
            )
        }
    },
)

const citySlice = createSlice({
    name: 'city',
    initialState,
    reducers: {
        selectCity: (state, action: PayloadAction<City>) => {
            state.selectedCity = action.payload
        },

        clearSelectedCity: (state) => {
            state.selectedCity = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCities.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchCities.fulfilled, (state, action) => {
                state.loading = false
                state.cities = action.payload
            })
            .addCase(fetchCities.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load cities.'
            })
    },
})

export const { selectCity, clearSelectedCity } = citySlice.actions

export default citySlice.reducer
