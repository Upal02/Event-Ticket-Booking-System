
/**
 * Vendor-related state used by two audiences:
 *   - the vendor portal: the signed-in vendor's profile, their event
 *     requests and per-event sales stats (fetchVendorWorkspace);
 *   - the admin console: every vendor profile and every vendor's requests
 *     for review (fetchAdminVendorData).
 * Whichever was loaded last fills `profiles` and `requests`.
 */
import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from '@reduxjs/toolkit'

import type {
    VendorProfile,
    VendorEventRequest,
    VendorEventStats,
    EventRequestStatus,
    EventPublicationStatus,
} from '../types/vendor/vendor'

import type { VendorEventRequestFormData } from '../types/vendor/vendor'
import {
    getVendorDashboard,
    getVendorProfile,
    getVendorRequests,
    submitVendorRequest as submitVendorRequestApi,
} from '../services/vendorService'
import {
    getAdminRequests,
    getAdminVendors,
    reviewRequest,
    setVendorStatus,
    type AccountStatus,
} from '../services/adminService'
import { publishVendorEvent } from './eventSlice'

// ============================================
// PAYLOAD TYPES
// ============================================

interface ReviewRequestPayload {
    requestId: string
    adminRemarks?: string
    reviewedAt?: string
}

interface UpdatePublicationPayload {
    requestId: string
    publicationStatus: EventPublicationStatus
}

// ============================================
// VENDOR STATE
// ============================================

export interface VendorState {
    currentVendorId: string
    profile: VendorProfile | null
    profiles: VendorProfile[]
    requests: VendorEventRequest[]
    eventStats: VendorEventStats[]
    loading: boolean
    error: string | null
}

// ============================================
// INITIAL STATE
// ============================================

const initialState: VendorState = {
    currentVendorId: '',
    profile: null,
    profiles: [],
    requests: [],
    eventStats: [],
    loading: false,
    error: null,
}

const message = (error: unknown) =>
    error instanceof Error ? error.message : 'Request failed.'

// ============================================
// VENDOR THUNKS
// ============================================

// Loads the signed-in vendor's profile, requests and statistics together.
export const fetchVendorWorkspace = createAsyncThunk<
    {
        profile: VendorProfile
        requests: VendorEventRequest[]
        eventStats: VendorEventStats[]
    },
    void,
    { rejectValue: string }
>('vendor/fetchWorkspace', async (_, { rejectWithValue }) => {
    try {
        const [profile, requests, dashboard] = await Promise.all([
            getVendorProfile(),
            getVendorRequests(),
            getVendorDashboard(),
        ])
        return { profile, requests, eventStats: dashboard.eventStats }
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const submitVendorRequest = createAsyncThunk<
    VendorEventRequest,
    VendorEventRequestFormData,
    { rejectValue: string }
>('vendor/submitRequest', async (formData, { rejectWithValue }) => {
    try {
        return await submitVendorRequestApi(formData)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// ============================================
// ADMIN THUNKS
// ============================================

export const fetchAdminVendorData = createAsyncThunk<
    { profiles: VendorProfile[]; requests: VendorEventRequest[] },
    void,
    { rejectValue: string }
>('vendor/fetchAdminData', async (_, { rejectWithValue }) => {
    try {
        const [profiles, requests] = await Promise.all([
            getAdminVendors(),
            getAdminRequests(),
        ])
        return { profiles, requests }
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const reviewVendorRequest = createAsyncThunk<
    VendorEventRequest,
    { requestId: string; decision: 'Approved' | 'Rejected'; adminRemarks?: string },
    { rejectValue: string }
>('vendor/reviewRequest', async ({ requestId, decision, adminRemarks }, { rejectWithValue }) => {
    try {
        return await reviewRequest(requestId, decision, adminRemarks)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

export const changeVendorStatus = createAsyncThunk<
    { id: string; status: AccountStatus },
    { vendorId: string; status: AccountStatus },
    { rejectValue: string }
>('vendor/changeStatus', async ({ vendorId, status }, { rejectWithValue }) => {
    try {
        return await setVendorStatus(vendorId, status)
    } catch (error) {
        return rejectWithValue(message(error))
    }
})

// Swaps in the server's copy of a request, or adds it at the top if new.
const replaceRequest = (state: VendorState, request: VendorEventRequest) => {
    const index = state.requests.findIndex((item) => item.id === request.id)

    if (index === -1) {
        state.requests.unshift(request)
    } else {
        state.requests[index] = request
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function updateRequestStatus(
    request: VendorEventRequest,
    status: EventRequestStatus,
    payload: ReviewRequestPayload,
) {
    request.status = status
    request.reviewedAt = payload.reviewedAt ?? new Date().toISOString()
    request.adminRemarks = payload.adminRemarks ?? ''
}

// ============================================
// VENDOR SLICE
// ============================================

const vendorSlice = createSlice({
    name: 'vendor',
    initialState,

    reducers: {
        // ----------------------------------------
        // ACTIVE VENDOR
        // ----------------------------------------

        setCurrentVendorId: (
            state,
            action: PayloadAction<string>,
        ) => {
            state.currentVendorId = action.payload

            state.profile =
                state.profiles.find(
                    (vendor) => vendor.id === action.payload,
                ) ?? null
        },

        // ----------------------------------------
        // VENDOR PROFILES
        // ----------------------------------------

        setVendorProfile: (
            state,
            action: PayloadAction<VendorProfile>,
        ) => {
            const updatedProfile = action.payload

            const existingIndex = state.profiles.findIndex(
                (vendor) => vendor.id === updatedProfile.id,
            )

            if (existingIndex === -1) {
                state.profiles.push(updatedProfile)
            } else {
                state.profiles[existingIndex] = updatedProfile
            }

            if (state.currentVendorId === updatedProfile.id) {
                state.profile = updatedProfile
            }
        },

        setVendorProfiles: (
            state,
            action: PayloadAction<VendorProfile[]>,
        ) => {
            state.profiles = action.payload

            state.profile =
                state.profiles.find(
                    (vendor) => vendor.id === state.currentVendorId,
                ) ?? null
        },

        addVendorProfile: (
            state,
            action: PayloadAction<VendorProfile>,
        ) => {
            const newProfile = action.payload

            const alreadyExists = state.profiles.some(
                (vendor) => vendor.id === newProfile.id,
            )

            if (!alreadyExists) {
                state.profiles.push(newProfile)
            }
        },

        // ----------------------------------------
        // EVENT REQUESTS
        // ----------------------------------------

        // Replaces the complete request collection.
        // Admin needs requests from every vendor.
        setVendorRequests: (
            state,
            action: PayloadAction<VendorEventRequest[]>,
        ) => {
            state.requests = action.payload
        },

        // Adds a request submitted by the active vendor.
        addVendorRequest: (
            state,
            action: PayloadAction<VendorEventRequest>,
        ) => {
            const newRequest = action.payload

            if (newRequest.vendorId !== state.currentVendorId) {
                return
            }

            const vendorExists = state.profiles.some(
                (vendor) => vendor.id === newRequest.vendorId,
            )

            const requestExists = state.requests.some(
                (request) => request.id === newRequest.id,
            )

            if (vendorExists && !requestExists) {
                state.requests.unshift(newRequest)
            }
        },

        // ----------------------------------------
        // ADMIN REQUEST REVIEW
        // ----------------------------------------

        approveVendorRequest: (
            state,
            action: PayloadAction<ReviewRequestPayload>,
        ) => {
            const request = state.requests.find(
                (item) => item.id === action.payload.requestId,
            )

            if (!request || request.status !== 'Pending') {
                return
            }

            updateRequestStatus(
                request,
                'Approved',
                action.payload,
            )

            request.publicationStatus = 'Not Published'
        },

        rejectVendorRequest: (
            state,
            action: PayloadAction<ReviewRequestPayload>,
        ) => {
            const request = state.requests.find(
                (item) => item.id === action.payload.requestId,
            )

            if (!request || request.status !== 'Pending') {
                return
            }

            updateRequestStatus(
                request,
                'Rejected',
                action.payload,
            )

            request.publicationStatus = 'Not Published'
        },

        // ----------------------------------------
        // EVENT PUBLICATION
        // ----------------------------------------

        setRequestPublicationStatus: (
            state,
            action: PayloadAction<UpdatePublicationPayload>,
        ) => {
            const { requestId, publicationStatus } = action.payload

            const request = state.requests.find(
                (item) => item.id === requestId,
            )

            if (!request || request.status !== 'Approved') {
                return
            }

            request.publicationStatus = publicationStatus
        },

        // ----------------------------------------
        // EVENT PERFORMANCE
        // ----------------------------------------

        setVendorEventStats: (
            state,
            action: PayloadAction<VendorEventStats[]>,
        ) => {
            state.eventStats = action.payload
        },

        // ----------------------------------------
        // LOADING AND ERROR HANDLING
        // ----------------------------------------

        setVendorLoading: (
            state,
            action: PayloadAction<boolean>,
        ) => {
            state.loading = action.payload
        },

        setVendorError: (
            state,
            action: PayloadAction<string | null>,
        ) => {
            state.error = action.payload
        },

        clearVendorError: (state) => {
            state.error = null
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchVendorWorkspace.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchVendorWorkspace.fulfilled, (state, action) => {
                const { profile, requests, eventStats } = action.payload
                state.loading = false
                state.currentVendorId = profile.id
                state.profile = profile
                state.profiles = [profile]
                state.requests = requests
                state.eventStats = eventStats
            })
            .addCase(fetchVendorWorkspace.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load vendor data.'
            })
            .addCase(submitVendorRequest.fulfilled, (state, action) => {
                replaceRequest(state, action.payload)
            })

            .addCase(fetchAdminVendorData.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchAdminVendorData.fulfilled, (state, action) => {
                state.loading = false
                state.profiles = action.payload.profiles
                state.requests = action.payload.requests
            })
            .addCase(fetchAdminVendorData.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload ?? 'Unable to load vendor data.'
            })
            .addCase(reviewVendorRequest.fulfilled, (state, action) => {
                replaceRequest(state, action.payload)
            })
            .addCase(reviewVendorRequest.rejected, (state, action) => {
                state.error = action.payload ?? 'Unable to review request.'
            })
            .addCase(changeVendorStatus.fulfilled, (state, action) => {
                const vendor = state.profiles.find((item) => item.id === action.payload.id)
                if (vendor) vendor.status = action.payload.status
            })
            .addCase(publishVendorEvent.fulfilled, (state, action) => {
                const request = state.requests.find((item) => item.id === action.payload.requestId)
                if (request) request.publicationStatus = action.payload.publicationStatus
            })
    },
})

// ============================================
// ACTION EXPORTS
// ============================================

export const {
    setCurrentVendorId,
    setVendorProfile,
    setVendorProfiles,
    addVendorProfile,
    setVendorRequests,
    addVendorRequest,
    approveVendorRequest,
    rejectVendorRequest,
    setRequestPublicationStatus,
    setVendorEventStats,
    setVendorLoading,
    setVendorError,
    clearVendorError,
} = vendorSlice.actions

export default vendorSlice.reducer
