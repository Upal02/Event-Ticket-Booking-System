/**
 * Event state shared by the customer pages and the admin event screens.
 *
 * `events` holds whichever list was loaded last: published events for
 * customers (fetchPublishedEvents) or every event for admins
 * (fetchAdminEvents). `detailsById` caches the extra detail-page data per
 * event so revisiting an event does not need another request.
 */
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import type { Event, EventStatus } from '../types/customer/event'
import type { EventDetails } from '../types/customer/eventDetails'
import {
    getEventDetails,
    getEvents,
    type EventQuery,
} from '../services/customerService'
import {
    createAdminEvent,
    deleteAdminEvent,
    getAdminEvents,
    setAdminEventStatus,
    setRequestPublication,
    updateAdminEvent,
    type AdminEventInput,
} from '../services/adminService'

interface EventState {
    events: Event[]
    selectedEvent: Event | null
    detailsById: Record<string, EventDetails>
    loading: boolean
    error: string | null
}

interface UpdateEventPayload {
    eventId: string
    changes: Partial<Omit<Event, 'id'>>
}

interface UpdateEventStatusPayload {
    eventId: string
    status: EventStatus
}

const initialState: EventState = {
    events: [],
    selectedEvent: null,
    detailsById: {},
    loading: false,
    error: null,
}

const message = (error: unknown) =>
    error instanceof Error ? error.message : 'Request failed.'

// ============================================
// THUNKS
// ============================================

// Published events for customers (optionally filtered by city/search).
export const fetchPublishedEvents = createAsyncThunk<
    Event[],
    EventQuery | undefined,
    { rejectValue: string }
>('event/fetchPublished', async (query, { rejectWithValue }) => {
    try {
        return await getEvents(query)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const fetchEventDetails = createAsyncThunk<
    { event: Event; details: EventDetails },
    string,
    { rejectValue: string }
>('event/fetchDetails', async (eventId, { rejectWithValue }) => {
    try {
        return await getEventDetails(eventId)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Admin: every event regardless of status.
export const fetchAdminEvents = createAsyncThunk<
    Event[],
    void,
    { rejectValue: string }
>('event/fetchAdmin', async (_, { rejectWithValue }) => {
    try {
        return await getAdminEvents()
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const createEvent = createAsyncThunk<
    Event,
    AdminEventInput,
    { rejectValue: string }
>('event/create', async (input, { rejectWithValue }) => {
    try {
        return await createAdminEvent(input)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const saveEvent = createAsyncThunk<
    Event,
    { eventId: string; input: AdminEventInput },
    { rejectValue: string }
>('event/save', async ({ eventId, input }, { rejectWithValue }) => {
    try {
        return await updateAdminEvent(eventId, input)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const changeEventStatus = createAsyncThunk<
    Event,
    UpdateEventStatusPayload,
    { rejectValue: string }
>('event/changeStatus', async ({ eventId, status }, { rejectWithValue }) => {
    try {
        return await setAdminEventStatus(eventId, status)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Deletes an event, or cancels it when bookings exist.
export const removeEvent = createAsyncThunk<
    { eventId: string; deleted: boolean },
    string,
    { rejectValue: string }
>('event/remove', async (eventId, { rejectWithValue }) => {
    try {
        const result = await deleteAdminEvent(eventId)
        return { eventId, deleted: result.deleted }
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Publishes/unpublishes an approved vendor request (event ID = request ID).
export const publishVendorEvent = createAsyncThunk<
    { requestId: string; event: Event | null; publicationStatus: 'Published' | 'Unpublished' },
    { requestId: string; publicationStatus: 'Published' | 'Unpublished' },
    { rejectValue: string }
>('event/publishVendorEvent', async ({ requestId, publicationStatus }, { rejectWithValue }) => {
    try {
        const event = await setRequestPublication(requestId, publicationStatus)
        return { requestId, event, publicationStatus }
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Inserts or replaces an event in the list (and the selection) with the
// version returned by the server, so the UI always reflects saved data.
const upsert = (state: EventState, event: Event) => {
    const index = state.events.findIndex((item) => item.id === event.id)

    if (index === -1) {
        state.events.push(event)
    } else {
        state.events[index] = event
    }

    if (state.selectedEvent?.id === event.id) {
        state.selectedEvent = event
    }
}

const eventSlice = createSlice({
    name: 'event',
    initialState,
    // Local-only reducers: they change Redux state without calling the API.
    reducers: {
        setEvents: (state, action: PayloadAction<Event[]>) => {
            state.events = action.payload

            if (state.selectedEvent) {
                state.selectedEvent =
                    state.events.find(
                        (event) => event.id === state.selectedEvent?.id,
                    ) ?? null
            }
        },

        addEvent: (state, action: PayloadAction<Event>) => {
            const eventExists = state.events.some(
                (event) => event.id === action.payload.id,
            )

            if (!eventExists) {
                state.events.push(action.payload)
            }
        },

        updateEvent: (state, action: PayloadAction<UpdateEventPayload>) => {
            const { eventId, changes } = action.payload

            const eventIndex = state.events.findIndex(
                (event) => event.id === eventId,
            )

            if (eventIndex === -1) return

            state.events[eventIndex] = {
                ...state.events[eventIndex],
                ...changes,
                id: eventId,
            }

            if (state.selectedEvent?.id === eventId) {
                state.selectedEvent = state.events[eventIndex]
            }
        },

        deleteEvent: (state, action: PayloadAction<string>) => {
            const eventId = action.payload

            state.events = state.events.filter(
                (event) => event.id !== eventId,
            )

            if (state.selectedEvent?.id === eventId) {
                state.selectedEvent = null
            }
        },

        setEventStatus: (
            state,
            action: PayloadAction<UpdateEventStatusPayload>,
        ) => {
            const { eventId, status } = action.payload

            const event = state.events.find(
                (item) => item.id === eventId,
            )

            if (!event) return

            event.status = status

            if (state.selectedEvent?.id === eventId) {
                state.selectedEvent.status = status
            }
        },

        selectEvent: (state, action: PayloadAction<Event>) => {
            state.selectedEvent = action.payload
        },

        clearSelectedEvent: (state) => {
            state.selectedEvent = null
        },

        clearEventError: (state) => {
            state.error = null
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchPublishedEvents.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchPublishedEvents.fulfilled, (state, action) => {
                state.loading = false
                state.events = action.payload
            })
            .addCase(fetchPublishedEvents.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load events.'
            })

            .addCase(fetchEventDetails.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchEventDetails.fulfilled, (state, action) => {
                state.loading = false
                upsert(state, action.payload.event)
                state.detailsById[action.payload.event.id] = action.payload.details
            })
            .addCase(fetchEventDetails.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load this event.'
            })

            .addCase(fetchAdminEvents.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchAdminEvents.fulfilled, (state, action) => {
                state.loading = false
                state.events = action.payload
            })
            .addCase(fetchAdminEvents.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load events.'
            })

            .addCase(createEvent.fulfilled, (state, action) => upsert(state, action.payload))
            .addCase(saveEvent.fulfilled, (state, action) => upsert(state, action.payload))
            .addCase(changeEventStatus.fulfilled, (state, action) => upsert(state, action.payload))
            .addCase(publishVendorEvent.fulfilled, (state, action) => {
                if (action.payload.event) upsert(state, action.payload.event)
            })
            // Mirror the backend: drop deleted events, mark kept ones Cancelled.
            .addCase(removeEvent.fulfilled, (state, action) => {
                if (action.payload.deleted) {
                    state.events = state.events.filter((event) => event.id !== action.payload.eventId)
                } else {
                    const event = state.events.find((item) => item.id === action.payload.eventId)
                    if (event) event.status = 'Cancelled'
                }
            })
            // Shared error handling for the admin mutation thunks (create,
            // save, status change, remove, publish). Fetch thunks are
            // excluded because they have their own cases above.
            .addMatcher(
                (action): action is PayloadAction<string> =>
                    action.type.startsWith('event/') &&
                    action.type.endsWith('/rejected') &&
                    !action.type.includes('fetch'),
                (state, action) => {
                    state.error = action.payload ?? 'Request failed.'
                },
            )
    },
})

export const {
    setEvents,
    addEvent,
    updateEvent,
    deleteEvent,
    setEventStatus,
    selectEvent,
    clearSelectedEvent,
    clearEventError,
} = eventSlice.actions

export default eventSlice.reducer
