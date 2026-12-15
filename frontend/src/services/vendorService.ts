import api, { request } from './api'
import type {
    VendorDashboardStats,
    VendorEventRequest,
    VendorEventRequestFormData,
    VendorEventStats,
    VendorProfile,
} from '../types/vendor/vendor'

// API calls for the vendor portal (/api/vendor). Vendors propose events by
// submitting requests; an admin must approve and publish them before
// customers can see them.

export const getVendorProfile = async () =>
    (await request<{ profile: VendorProfile }>(api.get('/vendor/profile'))).profile

export const updateVendorProfile = async (profile: {
    ownerName: string
    businessName: string
    phone: string
    businessDescription?: string
}) => (await request<{ profile: VendorProfile }>(api.put('/vendor/profile', profile))).profile

export const getVendorDashboard = () =>
    request<{ stats: VendorDashboardStats; eventStats: VendorEventStats[] }>(
        api.get('/vendor/dashboard'),
    )

export const getVendorRequests = async () =>
    (await request<{ requests: VendorEventRequest[] }>(api.get('/vendor/requests'))).requests

export const getVendorRequest = async (requestId: string) =>
    (await request<{ request: VendorEventRequest }>(api.get(`/vendor/requests/${requestId}`))).request

export const submitVendorRequest = async (formData: VendorEventRequestFormData) =>
    (await request<{ request: VendorEventRequest }>(api.post('/vendor/requests', formData))).request
