// Coloured badge for a request's review status or publication status.

import type {
    EventRequestStatus,
    EventPublicationStatus,
} from '../../types/vendor/vendor'

interface VendorStatusBadgeProps {
    status: EventRequestStatus | EventPublicationStatus
}

const statusStyles: Record<
    VendorStatusBadgeProps['status'],
    string
> = {
    Pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    Approved: 'bg-green-500/10 text-green-400 border-green-500/20',
    Rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    Published: 'bg-green-500/10 text-green-400 border-green-500/20',
    'Not Published': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    Unpublished: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
}

function VendorStatusBadge({ status }: VendorStatusBadgeProps) {
    return (
        <span
            className={`
                inline-flex items-center
                rounded-full border
                px-3 py-1
                text-xs font-medium
                whitespace-nowrap
                ${statusStyles[status]}
            `}
        >
            <span
                className="mr-2 h-1.5 w-1.5 rounded-full bg-current"
                aria-hidden="true"
            />
            {status}
        </span>
    )
}

export default VendorStatusBadge
