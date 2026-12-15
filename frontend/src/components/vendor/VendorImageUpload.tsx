// Poster picker for event requests. Validates type and size, shows a
// preview using a temporary blob: URL and passes the File to the parent.

import { useEffect, useRef, useState } from 'react'

interface VendorImageUploadProps {
    onImageChange: (file: File | null, previewUrl: string) => void
    initialPreview?: string
}

// 5 MB, in line with the backend's image size limit.
const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
]

function VendorImageUpload({
    onImageChange,
    initialPreview = '',
}: VendorImageUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    const [previewUrl, setPreviewUrl] = useState(initialPreview)
    const [error, setError] = useState('')

    // Keep the preview synchronized if the parent supplies a new image
    // (adjusting state during render, as recommended by React).
    const [lastInitialPreview, setLastInitialPreview] = useState(initialPreview)

    if (lastInitialPreview !== initialPreview) {
        setLastInitialPreview(initialPreview)
        setPreviewUrl(initialPreview)
    }

    // Release temporary browser URLs when the component unmounts.
    useEffect(() => {
        return () => {
            if (previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    const handleFileChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0]

        if (!file) return

        setError('')

        if (!ALLOWED_TYPES.includes(file.type)) {
            setError('Please upload a JPG, JPEG, PNG or WEBP image.')
            event.target.value = ''
            return
        }

        if (file.size > MAX_FILE_SIZE) {
            setError('Image size must not exceed 5 MB.')
            event.target.value = ''
            return
        }

        const newPreviewUrl = URL.createObjectURL(file)

        setPreviewUrl((previousUrl) => {
            if (previousUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previousUrl)
            }

            return newPreviewUrl
        })

        onImageChange(file, newPreviewUrl)
    }

    const handleRemove = () => {
        setPreviewUrl((previousUrl) => {
            if (previousUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previousUrl)
            }

            return ''
        })

        setError('')

        if (inputRef.current) {
            inputRef.current.value = ''
        }

        onImageChange(null, '')
    }

    return (
        <div className="w-full">
            <label className="mb-2 block text-sm font-medium text-[#F5F0F1]">
                Event Poster
                <span className="ml-1 text-[#E05268]">*</span>
            </label>

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload event poster"
            />

            {previewUrl ? (
                <div className="
                    overflow-hidden rounded-2xl
                    border border-[#33252B]
                    bg-[#19151A]
                ">
                    <div className="relative aspect-video w-full">
                        <img
                            src={previewUrl}
                            alt="Event poster preview"
                            className="h-full w-full object-cover"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div>
                            <p className="text-sm font-medium text-[#F5F0F1]">
                                Poster uploaded
                            </p>

                            <p className="mt-1 text-xs text-[#998A90]">
                                JPG, PNG or WEBP · Maximum 5 MB
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="
                                    rounded-lg border border-[#33252B]
                                    px-3 py-2 text-xs font-medium
                                    text-[#F0B8C1]
                                    transition hover:bg-[#241B21]
                                "
                            >
                                Replace
                            </button>

                            <button
                                type="button"
                                onClick={handleRemove}
                                className="
                                    rounded-lg border border-red-500/20
                                    px-3 py-2 text-xs font-medium
                                    text-red-400
                                    transition hover:bg-red-500/10
                                "
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="
                        flex aspect-video w-full flex-col
                        items-center justify-center gap-3
                        rounded-2xl border-2 border-dashed
                        border-[#33252B] bg-[#19151A]/60
                        px-5 text-center
                        transition duration-200
                        hover:border-[#B4233B]/60
                        hover:bg-[#241B21]
                    "
                >
                    <span className="
                        flex h-12 w-12 items-center justify-center
                        rounded-xl bg-[#B4233B]/10
                        text-2xl text-[#E05268]
                    ">
                        +
                    </span>

                    <span className="text-sm font-medium text-[#F5F0F1]">
                        Click to upload event poster
                    </span>

                    <span className="text-xs text-[#998A90]">
                        JPG, PNG or WEBP · Maximum 5 MB
                    </span>
                </button>
            )}

            {error && (
                <p className="mt-2 text-sm text-red-400" role="alert">
                    {error}
                </p>
            )}

            <p className="mt-2 text-xs text-[#998A90]">
                Recommended poster ratio: 16:9 for the best display.
            </p>
        </div>
    )
}

export default VendorImageUpload
