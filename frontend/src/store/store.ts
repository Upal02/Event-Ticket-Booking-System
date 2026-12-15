
import { configureStore } from '@reduxjs/toolkit'

// Import reducers for each major area of application state.
import authReducer, { clearAuthSession } from './authSlice'
import { setUnauthorizedHandler } from '../services/api'
import cityReducer from './citySlice'
import eventReducer from './eventSlice'
import bookingReducer from './bookingSlice'
import vendorReducer from './vendorSlice'

// Configure the central Redux store.
// Each reducer manages its own independent part of the application state.
export const store = configureStore({
    reducer: {
        auth: authReducer,       // Logged-in user and authentication state
        city: cityReducer,       // Supported cities and the currently selected city
        event: eventReducer,     // Loaded events, per-event details cache and selected event
        booking: bookingReducer, // Temporary booking journey and ticket selections
        vendor: vendorReducer,   // Vendor profile, event requests and event statistics
    },
})

// When the API rejects the stored token (401), end the Redux session too.
// Protected routes then redirect the user to the correct login page.
setUnauthorizedHandler(() => {
    store.dispatch(clearAuthSession())
})

// RootState represents the complete Redux state structure.
// Use it with useSelector() to access application state with TypeScript support.
export type RootState = ReturnType<typeof store.getState>

// AppDispatch provides correctly typed Redux dispatch actions.
// Use it with useDispatch<AppDispatch>() when dispatching actions.
export type AppDispatch = typeof store.dispatch
