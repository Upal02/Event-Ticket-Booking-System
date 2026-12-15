// Phone field with a fixed +91 prefix. It only reports the 10 local digits;
// callers add the +91 country code before sending to the API.

interface IndianPhoneInputProps {
    id: string
    value: string
    onChange: (value: string) => void
    required?: boolean
}

function IndianPhoneInput({
    id,
    value,
    onChange,
    required = true,
}: IndianPhoneInputProps) {
    const handleChange = (input: string) => {
        // Strip anything that is not a digit and cap at 10 digits.
        const digitsOnly = input.replace(/\D/g, '').slice(0, 10)
        onChange(digitsOnly)
    }

    return (
        <div>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-[#D8C8CC]"
            >
                Phone Number
            </label>

            <div className="flex w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] transition focus-within:border-[#B4233B] focus-within:ring-2 focus-within:ring-[#B4233B]/20">

                <span className="flex items-center border-r border-white/10 px-4 text-sm font-medium text-[#F0B8C1]">
                    +91
                </span>

                <input
                    id={id}
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="10-digit mobile number"
                    value={value}
                    onChange={(event) => handleChange(event.target.value)}
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9."
                    maxLength={10}
                    required={required}
                    className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-[#998A90]"
                />
            </div>
        </div>
    )
}

export default IndianPhoneInput
