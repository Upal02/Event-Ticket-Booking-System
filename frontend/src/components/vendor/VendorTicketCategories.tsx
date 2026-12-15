// Editable list of ticket categories (name, price, quantity) for the event
// request form. Fully controlled: every change is sent to the parent.

import type { VendorTicketCategory } from '../../types/vendor/vendor'

interface VendorTicketCategoriesProps {
    categories: VendorTicketCategory[]
    onChange: (categories: VendorTicketCategory[]) => void
}

function VendorTicketCategories({
    categories,
    onChange,
}: VendorTicketCategoriesProps) {
    const addCategory = () => {
        const newCategory: VendorTicketCategory = {
            // Client-side ID used only to identify rows while editing.
            id: crypto.randomUUID(),
            name: '',
            description: '',
            price: 0,
            quantity: 1,
        }

        onChange([...categories, newCategory])
    }

    const updateCategory = (
        id: string,
        field: keyof VendorTicketCategory,
        value: string | number,
    ) => {
        const updatedCategories = categories.map((category) =>
            category.id === id
                ? { ...category, [field]: value }
                : category,
        )

        onChange(updatedCategories)
    }

    const removeCategory = (id: string) => {
        onChange(
            categories.filter((category) => category.id !== id),
        )
    }

    const totalTickets = categories.reduce(
        (total, category) => total + (Number(category.quantity) || 0),
        0,
    )

    return (
        <section className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-[#F5F0F1]">
                        Ticket Categories
                    </h3>

                    <p className="mt-1 text-sm text-[#998A90]">
                        Set ticket types, prices and available quantities.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addCategory}
                    className="
                        inline-flex items-center justify-center gap-2
                        rounded-xl border border-[#B4233B]/40
                        bg-[#B4233B]/10 px-4 py-2.5
                        text-sm font-medium text-[#F0B8C1]
                        transition hover:bg-[#B4233B]/20
                    "
                >
                    <span className="text-lg">+</span>
                    Add Category
                </button>
            </div>

            {categories.length === 0 ? (
                <div className="
                    rounded-2xl border border-dashed
                    border-[#33252B] bg-[#19151A]/60
                    px-5 py-10 text-center
                ">
                    <p className="text-sm font-medium text-[#F5F0F1]">
                        No ticket categories added
                    </p>

                    <p className="mt-2 text-xs text-[#998A90]">
                        Add at least one category to configure event tickets.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {categories.map((category, index) => (
                        <div
                            key={category.id}
                            className="
                                rounded-2xl border border-[#33252B]
                                bg-[#19151A] p-5
                            "
                        >
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="
                                        flex h-8 w-8 items-center justify-center
                                        rounded-lg bg-[#B4233B]/10
                                        text-sm font-semibold text-[#E05268]
                                    ">
                                        {index + 1}
                                    </span>

                                    <h4 className="text-sm font-semibold text-[#F5F0F1]">
                                        Ticket Category
                                    </h4>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeCategory(category.id)}
                                    className="
                                        rounded-lg px-3 py-2
                                        text-xs font-medium text-red-400
                                        transition hover:bg-red-500/10
                                    "
                                    aria-label={`Remove ticket category ${index + 1}`}
                                >
                                    Remove
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor={`ticket-name-${category.id}`}
                                        className="mb-2 block text-sm text-[#D8C8CC]"
                                    >
                                        Category Name *
                                    </label>

                                    <input
                                        id={`ticket-name-${category.id}`}
                                        type="text"
                                        value={category.name}
                                        onChange={(event) =>
                                            updateCategory(
                                                category.id,
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="e.g. General Admission"
                                        maxLength={60}
                                        className="
                                            w-full rounded-xl border
                                            border-[#33252B] bg-[#0B0B10]
                                            px-4 py-3 text-sm text-[#F5F0F1]
                                            outline-none transition
                                            placeholder:text-[#665960]
                                            focus:border-[#B4233B]
                                        "
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`ticket-description-${category.id}`}
                                        className="mb-2 block text-sm text-[#D8C8CC]"
                                    >
                                        Description
                                    </label>

                                    <input
                                        id={`ticket-description-${category.id}`}
                                        type="text"
                                        value={category.description ?? ''}
                                        onChange={(event) =>
                                            updateCategory(
                                                category.id,
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Optional ticket details"
                                        maxLength={150}
                                        className="
                                            w-full rounded-xl border
                                            border-[#33252B] bg-[#0B0B10]
                                            px-4 py-3 text-sm text-[#F5F0F1]
                                            outline-none transition
                                            placeholder:text-[#665960]
                                            focus:border-[#B4233B]
                                        "
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`ticket-price-${category.id}`}
                                        className="mb-2 block text-sm text-[#D8C8CC]"
                                    >
                                        Ticket Price (₹) *
                                    </label>

                                    <input
                                        id={`ticket-price-${category.id}`}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={category.price}
                                        onChange={(event) =>
                                            updateCategory(
                                                category.id,
                                                'price',
                                                Math.max(
                                                    0,
                                                    Number(event.target.value),
                                                ),
                                            )
                                        }
                                        className="
                                            w-full rounded-xl border
                                            border-[#33252B] bg-[#0B0B10]
                                            px-4 py-3 text-sm text-[#F5F0F1]
                                            outline-none transition
                                            focus:border-[#B4233B]
                                        "
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor={`ticket-quantity-${category.id}`}
                                        className="mb-2 block text-sm text-[#D8C8CC]"
                                    >
                                        Available Quantity *
                                    </label>

                                    <input
                                        id={`ticket-quantity-${category.id}`}
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={category.quantity}
                                        onChange={(event) =>
                                            updateCategory(
                                                category.id,
                                                'quantity',
                                                Math.max(
                                                    1,
                                                    Math.floor(
                                                        Number(event.target.value) || 1,
                                                    ),
                                                ),
                                            )
                                        }
                                        className="
                                            w-full rounded-xl border
                                            border-[#33252B] bg-[#0B0B10]
                                            px-4 py-3 text-sm text-[#F5F0F1]
                                            outline-none transition
                                            focus:border-[#B4233B]
                                        "
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="
                flex flex-wrap items-center justify-between gap-3
                rounded-xl border border-[#33252B]
                bg-[#19151A]/70 px-4 py-3
            ">
                <span className="text-sm text-[#998A90]">
                    Total ticket categories: <strong className="text-[#F5F0F1]">{categories.length}</strong>
                </span>

                <span className="text-sm text-[#998A90]">
                    Total ticket capacity: <strong className="text-[#F0B8C1]">{totalTickets.toLocaleString('en-IN')}</strong>
                </span>
            </div>
        </section>
    )
}

export default VendorTicketCategories

