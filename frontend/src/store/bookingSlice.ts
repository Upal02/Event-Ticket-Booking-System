/**
 * Booking state for the customer purchase journey and booking lists.
 *
 * Journey: TicketSelection sets `quantities` and saves a `draft` ->
 * BookingSummary reviews it -> Checkout creates a PENDING booking
 * (`pendingBooking`) and pays for it -> on success the confirmed booking
 * joins `completedBookings` and the journey state is reset.
 *
 * `completedBookings` also serves the booking history pages: a customer's
 * own bookings, or every booking for admins.
 */
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import type {
    CustomerBooking,
    BookingDraft,
    BookingStatus,
} from '../types/customer/booking'
import {
    createBooking,
    getMyBookings,
    payForBooking,
    type CreateBookingRequest,
} from '../services/customerService'
import {
    cancelAdminBooking,
    getAdminBookings,
} from '../services/adminService'

// ============================================
// BOOKING STATE
// ============================================

interface BookingState {
    // Event the current ticket selection belongs to.
    eventId: string | null
    // Selected quantity per ticket category ID.
    quantities: Record<string, number>
    draft: BookingDraft | null
    // Pending (unpaid) booking created at checkout, reused on payment retry.
    pendingBooking: CustomerBooking | null
    // Customer: own bookings. Admin: all bookings.
    completedBookings: CustomerBooking[]
    loading: boolean
    error: string | null
}

interface TicketQuantityPayload {
    eventId: string
    ticketId: string
    quantity: number
}

interface UpdateBookingStatusPayload {
    bookingId: string
    bookingStatus: BookingStatus
}

// ============================================
// INITIAL STATE
// ============================================

const initialState: BookingState = {
    eventId: null,
    quantities: {},
    draft: null,
    pendingBooking: null,
    completedBookings: [],
    loading: false,
    error: null,
}

const message = (error: unknown) =>
    error instanceof Error ? error.message : 'Request failed.'

// ============================================
// THUNKS
// ============================================

export const fetchMyBookings = createAsyncThunk<CustomerBooking[], void, { rejectValue: string }>(
    'booking/fetchMine',
    async (_, { rejectWithValue }) => {
        try {
            return await getMyBookings()
        } catch (error) {
            return rejectWithValue(message(error))
        }
    },
)

export const fetchAllBookings = createAsyncThunk<CustomerBooking[], void, { rejectValue: string }>(
    'booking/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            return await getAdminBookings()
        } catch (error) {
            return rejectWithValue(message(error))
        }
    },
)

// Creates a PENDING booking (server validates availability and prices).
export const createPendingBooking = createAsyncThunk<
    CustomerBooking,
    CreateBookingRequest,
    { rejectValue: string }
>('booking/createPending', async (input, { rejectWithValue }) => {
    try {
        return await createBooking(input)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Simulated payment; success returns the CONFIRMED booking.
export const payPendingBooking = createAsyncThunk<
    CustomerBooking,
    { bookingId: string; paymentMethod: string; simulateFailure?: boolean },
    { rejectValue: string }
>('booking/pay', async ({ bookingId, paymentMethod, simulateFailure }, { rejectWithValue }) => {
    try {
        return await payForBooking(bookingId, paymentMethod, simulateFailure)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const cancelBooking = createAsyncThunk<CustomerBooking, string, { rejectValue: string }>(
    'booking/cancel',
    async (bookingId, { rejectWithValue }) => {
        try {
            return await cancelAdminBooking(bookingId)
        } catch (error) {
            return rejectWithValue(message(error))
        }
    },
)

const replaceBooking = (state: BookingState, booking: CustomerBooking) => {
    const index = state.completedBookings.findIndex((item) => item.id === booking.id)

    if (index === -1) {
        state.completedBookings.unshift(booking)
    } else {
        state.completedBookings[index] = booking
    }
}

// ============================================
// BOOKING SLICE
// ============================================

const bookingSlice = createSlice({
    name: 'booking',
    initialState,

    reducers: {
        // Ticket selection
        setTicketQuantity: (
            state,
            action: PayloadAction<TicketQuantityPayload>,
        ) => {
            const { eventId, ticketId, quantity } = action.payload

            // Selecting tickets for a different event starts a fresh journey.
            if (state.eventId !== eventId) {
                state.eventId = eventId
                state.quantities = {}
                state.draft = null
                state.pendingBooking = null
            }

            state.quantities[ticketId] = Math.max(0, quantity)
            // A changed selection needs a new booking at checkout.
            state.pendingBooking = null
        },

        // Booking draft
        saveBookingDraft: (
            state,
            action: PayloadAction<BookingDraft>,
        ) => {
            state.eventId = action.payload.eventId
            state.draft = action.payload
        },

        clearBookingDraft: (state) => {
            state.eventId = null
            state.quantities = {}
            state.draft = null
            state.pendingBooking = null
        },

        // Completed bookings
        addCompletedBooking: (
            state,
            action: PayloadAction<CustomerBooking>,
        ) => {
            const newBooking = action.payload

            const alreadyExists = state.completedBookings.some(
                (booking) =>
                    booking.id === newBooking.id ||
                    booking.bookingReference === newBooking.bookingReference,
            )

            if (!alreadyExists) {
                state.completedBookings.unshift(newBooking)
            }
        },

        setCompletedBookings: (
            state,
            action: PayloadAction<CustomerBooking[]>,
        ) => {
            state.completedBookings = action.payload
        },

        updateBookingStatus: (
            state,
            action: PayloadAction<UpdateBookingStatusPayload>,
        ) => {
            const booking = state.completedBookings.find(
                (item) => item.id === action.payload.bookingId,
            )

            if (booking) {
                booking.bookingStatus = action.payload.bookingStatus
            }
        },

        removeCompletedBooking: (
            state,
            action: PayloadAction<string>,
        ) => {
            state.completedBookings = state.completedBookings.filter(
                (booking) => booking.id !== action.payload,
            )
        },
    },

    extraReducers: (builder) => {
        // Both list thunks share the same loading/error handling.
        const loadList = (
            thunk: typeof fetchMyBookings | typeof fetchAllBookings,
        ) => {
            builder
                .addCase(thunk.pending, (state) => {
                    state.loading = true
                    state.error = null
                })
                .addCase(thunk.fulfilled, (state, action) => {
                    state.loading = false
                    state.completedBookings = action.payload
                })
                .addCase(thunk.rejected, (state, action) => {
                    state.loading = false
                    state.error = action.payload ?? 'Unable to load bookings.'
                })
        }

        loadList(fetchMyBookings)
        loadList(fetchAllBookings)

        builder
            .addCase(createPendingBooking.fulfilled, (state, action) => {
                state.pendingBooking = action.payload
            })
            // Payment confirmed: record the booking and reset the journey.
            // A failed payment leaves pendingBooking in place for a retry.
            .addCase(payPendingBooking.fulfilled, (state, action) => {
                replaceBooking(state, action.payload)
                state.pendingBooking = null
                state.quantities = {}
                state.draft = null
                state.eventId = null
            })
            .addCase(cancelBooking.fulfilled, (state, action) => {
                replaceBooking(state, action.payload)
            })
            .addCase(cancelBooking.rejected, (state, action) => {
                state.error = action.payload ?? 'Unable to cancel booking.'
            })
    },
})

// ============================================
// ACTION EXPORTS
// ============================================

export const {
    setTicketQuantity,
    saveBookingDraft,
    clearBookingDraft,
    addCompletedBooking,
    setCompletedBookings,
    updateBookingStatus,
    removeCompletedBooking,
} = bookingSlice.actions

export default bookingSlice.reducer
