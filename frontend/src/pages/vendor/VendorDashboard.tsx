// Vendor portal. A single page whose sidebar switches between sections:
// overview, create request, pending, approved, past events and business
// profile. Data comes from the vendor slice (fetchVendorWorkspace).

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import type { RootState, AppDispatch } from '../../store/store'
import {
    fetchVendorWorkspace,
    setVendorProfile,
    submitVendorRequest,
} from '../../store/vendorSlice'
import { logoutUser } from '../../store/authSlice'
import { updateVendorProfile } from '../../services/vendorService'
import { ROUTES } from '../../routes/routePaths'

import type {
    VendorDashboardSection,
    VendorEventRequest,
    VendorEventRequestFormData,
} from '../../types/vendor/vendor'

import VendorSidebar from '../../components/vendor/VendorSidebar'
import VendorHeader from '../../components/vendor/VendorHeader'
import VendorStatCard from '../../components/vendor/VendorStatCard'
import VendorRequestForm from '../../components/vendor/VendorRequestForm'
import VendorRequestTable from '../../components/vendor/VendorRequestTable'
import VendorRequestDetails from '../../components/vendor/VendorRequestDetails'

function VendorDashboard() {
    const dispatch = useDispatch<AppDispatch>()
    const navigate = useNavigate()

    const {
        currentVendorId,
        profile,
        requests,
        eventStats,
        loading,
        error: loadError,
    } = useSelector((state: RootState) => state.vendor)

    // Load the signed-in vendor's profile, requests and statistics.
    useEffect(() => {
        void dispatch(fetchVendorWorkspace())
    }, [dispatch])

    const [isEditingProfile, setIsEditingProfile] = useState(false)
    const [profileForm, setProfileForm] = useState({
        ownerName: '',
        businessName: '',
        phone: '',
        businessDescription: '',
    })
    const [profileMessage, setProfileMessage] = useState('')
    const [isSavingProfile, setIsSavingProfile] = useState(false)

    const startProfileEdit = () => {
        setProfileForm({
            ownerName: profile?.ownerName ?? '',
            businessName: profile?.businessName ?? '',
            phone: profile?.phone ?? '',
            businessDescription: profile?.businessDescription ?? '',
        })
        setProfileMessage('')
        setIsEditingProfile(true)
    }

    const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setIsSavingProfile(true)
        setProfileMessage('')

        try {
            const updated = await updateVendorProfile(profileForm)
            dispatch(setVendorProfile(updated))
            setIsEditingProfile(false)
            setProfileMessage('Profile updated successfully.')
        } catch (error) {
            setProfileMessage(
                error instanceof Error ? error.message : 'Unable to update profile.',
            )
        } finally {
            setIsSavingProfile(false)
        }
    }

    const handleLogout = async () => {
        await dispatch(logoutUser())
        navigate(ROUTES.vendor.login, { replace: true })
    }

    const [activeSection, setActiveSection] =
        useState<VendorDashboardSection>('overview')

    const [selectedRequest, setSelectedRequest] =
        useState<VendorEventRequest | null>(null)

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [submissionError, setSubmissionError] = useState('')

    // Use only requests belonging to the current vendor.
    const vendorRequests = useMemo(
        () => requests.filter(
            (request) => request.vendorId === currentVendorId,
        ),
        [requests, currentVendorId],
    )

    const today = new Date().toISOString().slice(0, 10)

    const pendingRequests = vendorRequests.filter(
        (request) => request.status === 'Pending',
    )

    const approvedRequests = vendorRequests.filter(
        (request) => request.status === 'Approved',
    )

    const rejectedRequests = vendorRequests.filter(
        (request) => request.status === 'Rejected',
    )

    // "Approved" means approved by an admin; it may or may not be published
    // yet. Past vs upcoming is decided by the event date (YYYY-MM-DD compare).
    const pastEvents = approvedRequests.filter(
        (request) => request.date < today,
    )

    const upcomingEvents = approvedRequests.filter(
        (request) => request.date >= today,
    )

    // Event IDs equal request IDs for published vendor events, so stats can be
    // matched to requests directly.
    const totalCustomers = eventStats
        .filter((stat) =>
            approvedRequests.some(
                (request) => request.id === stat.eventId,
            ),
        )
        .reduce((total, stat) => total + stat.totalCustomers, 0)

    const stats = {
        totalRequests: vendorRequests.length,
        pendingRequests: pendingRequests.length,
        approvedEvents: approvedRequests.length,
        rejectedRequests: rejectedRequests.length,
        totalCustomers,
    }

    const openRequestDetails = (request: VendorEventRequest) => {
        setSelectedRequest(request)
        setSuccessMessage('')
        setActiveSection('pending')
    }

    const returnToRequests = () => {
        setSelectedRequest(null)
    }

    const handleSectionChange = (section: VendorDashboardSection) => {
        setActiveSection(section)
        setSelectedRequest(null)
        setSuccessMessage('')
        setSubmissionError('')
    }

    // The poster is sent to the backend as a data URL with the request.
    const handleRequestSubmit = (
        formData: VendorEventRequestFormData,
        imageFile: File,
    ) => {
        setIsSubmitting(true)
        setSubmissionError('')
        setSuccessMessage('')

        const reader = new FileReader()

        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                setIsSubmitting(false)
                setSubmissionError('Unable to process the event poster.')
                return
            }

            dispatch(
                submitVendorRequest({
                    ...formData,
                    image: reader.result,
                    imageFileName: imageFile.name,
                }),
            )
                .unwrap()
                .then(() => {
                    setSuccessMessage(
                        'Your event request has been submitted successfully and is awaiting admin review.',
                    )
                    setActiveSection('pending')
                })
                .catch((error: unknown) => {
                    setSubmissionError(
                        typeof error === 'string'
                            ? error
                            : 'Unable to submit the event request. Please try again.',
                    )
                })
                .finally(() => setIsSubmitting(false))
        }

        reader.onerror = () => {
            setIsSubmitting(false)
            setSubmissionError(
                'There was a problem processing your poster. Please try again.',
            )
        }

        reader.readAsDataURL(imageFile)
    }

    const ownerName = profile?.ownerName ?? 'Vendor'
    const businessName = profile?.businessName ?? 'My Business'

    const renderOverview = () => (
        <div className="space-y-8">
            {(loading || loadError) && (
                <p
                    role={loadError ? 'alert' : 'status'}
                    className="rounded-xl border border-[#33252B] bg-[#19151A] px-4 py-3 text-sm text-[#F0B8C1]"
                >
                    {loadError ?? 'Loading your workspace...'}
                </p>
            )}

            {/* Welcome section */}
            <div>
                <h2 className="text-xl font-semibold text-[#F5F0F1]">
                    Welcome back, {ownerName.split(' ')[0]}!
                </h2>

                <p className="mt-2 text-sm text-[#998A90]">
                    Here's an overview of your event business.
                </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <VendorStatCard
                    title="Total Requests"
                    value={stats.totalRequests}
                    description="All event proposals submitted"
                    icon={<span>▦</span>}
                />

                <VendorStatCard
                    title="Pending Requests"
                    value={stats.pendingRequests}
                    description="Waiting for admin review"
                    icon={<span>◷</span>}
                />

                <VendorStatCard
                    title="Approved Events"
                    value={stats.approvedEvents}
                    description="Requests approved by administration"
                    icon={<span>✓</span>}
                />

                <VendorStatCard
                    title="Rejected Requests"
                    value={stats.rejectedRequests}
                    description="Requests requiring attention"
                    icon={<span>!</span>}
                />

                <VendorStatCard
                    title="Total Customers"
                    value={stats.totalCustomers.toLocaleString('en-IN')}
                    description="Customers across tracked approved events"
                    icon={<span>♙</span>}
                />
            </div>

            {/* Upcoming events */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5
            ">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="font-semibold text-[#F5F0F1]">
                            Upcoming Approved Events
                        </h3>

                        <p className="mt-1 text-xs text-[#998A90]">
                            Your approved events scheduled for the future.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleSectionChange('approved')}
                        className="text-xs font-medium text-[#F0B8C1] hover:text-[#E05268]"
                    >
                        View All →
                    </button>
                </div>

                {upcomingEvents.length > 0 ? (
                    <div className="space-y-3">
                        {upcomingEvents.slice(0, 3).map((request) => (
                            <button
                                key={request.id}
                                type="button"
                                onClick={() => openRequestDetails(request)}
                                className="
                                    flex w-full items-center gap-3
                                    rounded-xl border border-[#33252B]
                                    bg-[#0B0B10]/50 p-3 text-left
                                    transition hover:bg-[#241B21]
                                "
                            >
                                <img
                                    src={request.image}
                                    alt=""
                                    className="h-12 w-16 rounded-lg object-cover"
                                />

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-[#F5F0F1]">
                                        {request.title}
                                    </p>

                                    <p className="mt-1 text-xs text-[#998A90]">
                                        {request.venue.city} · {request.date}
                                    </p>
                                </div>

                                <span className="text-xs text-[#F0B8C1]">
                                    Details →
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="rounded-xl bg-[#0B0B10]/50 p-5 text-center text-sm text-[#998A90]">
                        No upcoming approved events yet.
                    </p>
                )}
            </section>

            {/* Recent requests */}
            <section className="
                rounded-2xl border border-[#33252B]
                bg-[#19151A] p-5
            ">
                <VendorRequestTable
                    requests={vendorRequests.slice(0, 5)}
                    onViewDetails={openRequestDetails}
                />
            </section>

            {/* Quick action */}
            <section className="
                flex flex-col gap-4 rounded-2xl
                border border-[#B4233B]/25
                bg-[#B4233B]/5 p-5 sm:flex-row
                sm:items-center sm:justify-between
            ">
                <div>
                    <h3 className="font-semibold text-[#F5F0F1]">
                        Have a new event idea?
                    </h3>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Submit your event proposal for administration review.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => handleSectionChange('create-request')}
                    className="
                        shrink-0 rounded-xl bg-[#B4233B]
                        px-5 py-3 text-sm font-semibold text-white
                        transition hover:bg-[#E05268]
                    "
                >
                    + Create Event Request
                </button>
            </section>
        </div>
    )

    // An open request detail view takes priority over the selected section.
    const renderContent = () => {
        if (selectedRequest) {
            return (
                <VendorRequestDetails
                    request={selectedRequest}
                    onBack={returnToRequests}
                />
            )
        }

        switch (activeSection) {
            case 'overview':
                return renderOverview()

            case 'create-request':
                return (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-lg font-semibold text-[#F5F0F1]">
                                Submit a New Event
                            </h2>

                            <p className="mt-1 text-sm text-[#998A90]">
                                Complete the information below to send your proposal for review.
                            </p>
                        </div>

                        {submissionError && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                            >
                                {submissionError}
                            </div>
                        )}

                        <VendorRequestForm
                            onSubmit={handleRequestSubmit}
                            isSubmitting={isSubmitting}
                            onCancel={() => handleSectionChange('overview')}
                        />
                    </div>
                )

            case 'pending':
                return (
                    <div className="space-y-5">
                        {successMessage && (
                            <div
                                role="status"
                                className="
                                    rounded-xl border border-green-500/20
                                    bg-green-500/10 p-4 text-sm text-green-400
                                "
                            >
                                {successMessage}
                            </div>
                        )}

                        <VendorRequestTable
                            requests={pendingRequests}
                            onViewDetails={openRequestDetails}
                        />
                    </div>
                )

            case 'approved':
                return (
                    <VendorRequestTable
                        requests={approvedRequests}
                        onViewDetails={openRequestDetails}
                    />
                )

            case 'past-events':
                return (
                    <div className="space-y-5">
                        <div>
                            <h2 className="text-lg font-semibold text-[#F5F0F1]">
                                Past Events
                            </h2>

                            <p className="mt-1 text-sm text-[#998A90]">
                                Approved events whose scheduled date has passed.
                            </p>
                        </div>

                        <VendorRequestTable
                            requests={pastEvents}
                            onViewDetails={openRequestDetails}
                        />
                    </div>
                )

            case 'profile':
                return (
                    <section className="
                        max-w-2xl rounded-2xl
                        border border-[#33252B]
                        bg-[#19151A] p-6
                    ">
                        <div className="flex items-center gap-4">
                            <div className="
                                flex h-14 w-14 items-center justify-center
                                rounded-2xl bg-[#B4233B]/15
                                text-xl font-semibold text-[#F0B8C1]
                            ">
                                {businessName.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold text-[#F5F0F1]">
                                    {businessName}
                                </h2>

                                <p className="mt-1 text-xs text-[#998A90]">
                                    Vendor Business Profile
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-5 border-t border-[#33252B] pt-6">
                            {[
                                ['Business Name', businessName],
                                ['Owner Name', ownerName],
                                ['Email Address', profile?.email ?? 'Not available'],
                                ['Phone Number', profile?.phone ?? 'Not available'],
                                ['Registration Date', profile?.registeredAt
                                    ? new Date(profile.registeredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                                    : 'Not available'],
                                ['Business Description', profile?.businessDescription || 'Not provided'],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-xs text-[#998A90]">
                                        {label}
                                    </p>

                                    <p className="mt-1 text-sm text-[#F5F0F1]">
                                        {value}
                                    </p>
                                </div>
                            ))}

                            {profileMessage && (
                                <p role="status" className="text-xs text-[#F0B8C1]">
                                    {profileMessage}
                                </p>
                            )}

                            {isEditingProfile ? (
                                <form
                                    onSubmit={(event) => void handleProfileSave(event)}
                                    className="space-y-4 border-t border-[#33252B] pt-5"
                                >
                                    {([
                                        ['ownerName', 'Owner Name'],
                                        ['businessName', 'Business Name'],
                                        ['phone', 'Phone (+91XXXXXXXXXX)'],
                                        ['businessDescription', 'Business Description'],
                                    ] as const).map(([field, label]) => (
                                        <label key={field} className="block text-xs text-[#998A90]">
                                            {label}
                                            <input
                                                value={profileForm[field]}
                                                onChange={(event) =>
                                                    setProfileForm((current) => ({
                                                        ...current,
                                                        [field]: event.target.value,
                                                    }))
                                                }
                                                required={field !== 'businessDescription'}
                                                className="mt-1 w-full rounded-xl border border-[#33252B] bg-[#0B0B10] px-4 py-2.5 text-sm text-[#F5F0F1] outline-none focus:border-[#B4233B]"
                                            />
                                        </label>
                                    ))}

                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={isSavingProfile}
                                            className="rounded-xl bg-[#B4233B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#E05268] disabled:opacity-50"
                                        >
                                            {isSavingProfile ? 'Saving...' : 'Save Profile'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingProfile(false)}
                                            className="rounded-xl border border-[#33252B] px-5 py-2.5 text-sm text-[#D8C8CC] hover:border-[#B4233B]/50"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <button
                                    type="button"
                                    onClick={startProfileEdit}
                                    className="rounded-xl border border-[#B4233B]/40 px-5 py-2.5 text-sm font-semibold text-[#F0B8C1] hover:bg-[#B4233B]/10"
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>
                    </section>
                )

            default:
                return null
        }
    }

    return (
        <div className="
            min-h-screen bg-[#0B0B10]
            text-[#F5F0F1]
        ">
            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside className="
                    hidden w-64 shrink-0
                    lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block
                ">
                    <VendorSidebar
                        activeSection={activeSection}
                        onSectionChange={handleSectionChange}
                        businessName={businessName}
                        ownerName={ownerName}
                        onLogout={() => void handleLogout()}
                    />
                </aside>

                {/* Main workspace */}
                <div className="
                    flex min-w-0 flex-1 flex-col
                    lg:ml-64
                ">
                    <VendorHeader
                        activeSection={activeSection}
                        ownerName={ownerName}
                    />

                    {/* Mobile navigation */}
                    <div className="
                        sticky top-0 z-20 border-b
                        border-[#33252B] bg-[#19151A]
                        p-3 lg:hidden
                    ">
                        <label
                            htmlFor="vendor-mobile-navigation"
                            className="sr-only"
                        >
                            Dashboard navigation
                        </label>

                        <select
                            id="vendor-mobile-navigation"
                            value={activeSection}
                            onChange={(event) =>
                                handleSectionChange(
                                    event.target.value as VendorDashboardSection,
                                )
                            }
                            className="
                                w-full rounded-xl border
                                border-[#33252B] bg-[#0B0B10]
                                px-4 py-3 text-sm text-[#F5F0F1]
                                outline-none focus:border-[#B4233B]
                            "
                        >
                            <option value="overview">Overview</option>
                            <option value="create-request">Create Event Request</option>
                            <option value="pending">Pending Requests</option>
                            <option value="approved">Approved Events</option>
                            <option value="past-events">Past Events</option>
                            <option value="profile">Business Profile</option>
                        </select>
                    </div>

                    <main className="
                        flex-1 px-4 py-6
                        sm:px-6 sm:py-8
                        xl:px-10
                    ">
                        <div className="mx-auto w-full max-w-[1500px]">
                            {renderContent()}
                        </div>
                    </main>

                    <footer className="
                        border-t border-[#33252B]
                        px-6 py-4 text-center
                    ">
                        <p className="text-xs text-[#665960]">
                            Vendor Portal · Event Ticket Booking System
                        </p>
                    </footer>
                </div>
            </div>
        </div>
    )
}

export default VendorDashboard
