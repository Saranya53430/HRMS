import { useState } from "react";
import { Plus, Pencil } from "lucide-react";

const emptyForm = {
    name: "",
    annualLimit: "",
    isPaid: true,
    requiresDocument: false,
    isActive: true,
};

export function LeaveTypes({ types, setTypes }) {

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const handleAdd = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const handleEdit = (type) => {
        setEditingId(type.id);

        setForm({
            ...type,
            annualLimit: type.annualLimit ?? "",
        });

        setShowModal(true);
    };

    const handleSave = (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            alert("Enter a leave type name.");
            return;
        }

        const duplicate = types.some(
            (type) =>
                type.name.toLowerCase() ===
                form.name.trim().toLowerCase() &&
                type.id !== editingId
        );

        if (duplicate) {
            alert("This leave type already exists.");
            return;
        }

        const limit = Number(form.annualLimit);

        if (
            form.isPaid &&
            (
                form.annualLimit === "" ||
                !Number.isFinite(limit) ||
                limit < 0 ||
                !Number.isInteger(limit * 2)
            )
        ) {
            alert("Enter a valid annual leave limit.");
            return;
        }

        const leaveData = {
            ...form,
            name: form.name.trim(),
            annualLimit: form.isPaid ? limit : null,
        };

        if (editingId !== null) {

            setTypes((previous) =>
                previous.map((type) =>
                    type.id === editingId
                        ? { ...leaveData, id: editingId }
                        : type
                )
            );

        } else {

            setTypes((previous) => [
                ...previous,
                {
                    ...leaveData,
                    id: Date.now(),
                },
            ]);
        }

        setShowModal(false);
        setForm(emptyForm);
    };

    const toggleStatus = (id) => {

        setTypes((previous) =>
            previous.map((type) =>
                type.id === id
                    ? {
                        ...type,
                        isActive: !type.isActive,
                    }
                    : type
            )
        );
    };

    return (
        <div className="leave-card">

            <div className="leave-types-header">

                <div>
                    <h2>Leave Types</h2>

                    <p className="leave-subtitle">
                        Manage leave categories and entitlements.
                    </p>
                </div>

                <button
                    type="button"
                    className="leave-type-add-btn"
                    onClick={handleAdd}
                >
                    <Plus size={18} />
                    Add Leave Type
                </button>

            </div>

            {/* Leave Types Table */}

            <div className="leave-table-wrapper">

                <table className="leave-table">

                    <thead>
                        <tr>
                            <th>Leave Type</th>
                            <th>Annual Limit</th>
                            <th>Payment</th>
                            <th>Document Required</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {types.map((type) => (

                            <tr key={type.id}>

                                <td>{type.name}</td>

                                <td>
                                    {type.annualLimit === null
                                        ? "No fixed limit"
                                        : `${type.annualLimit} days`}
                                </td>

                                <td>
                                    {type.isPaid ? "Paid" : "Unpaid"}
                                </td>

                                <td>
                                    {type.requiresDocument ? "Yes" : "No"}
                                </td>

                                <td>
                                    <span
                                        className={`leave-status ${type.isActive
                                                ? "approved"
                                                : "rejected"
                                            }`}
                                    >
                                        {type.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </td>

                                <td>

                                    <div className="leave-type-actions">

                                        <button
                                            type="button"
                                            className="allocation-edit-btn"
                                            onClick={() => handleEdit(type)}
                                        >
                                            <Pencil size={15} />
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className={
                                                type.isActive
                                                    ? "hr-reject-btn"
                                                    : "hr-approve-btn"
                                            }
                                            onClick={() =>
                                                toggleStatus(type.id)
                                            }
                                        >
                                            {type.isActive
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>

                                    </div>

                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

            {/* Add and Edit Popup */}

            {showModal && (

                <div className="allocation-overlay">

                    <div
                        className="allocation-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="leave-type-title"
                    >

                        <h2 id="leave-type-title">
                            {editingId !== null
                                ? "Edit Leave Type"
                                : "Add Leave Type"}
                        </h2>

                        <form onSubmit={handleSave}>

                            <label htmlFor="type-name">
                                Leave Type Name *
                            </label>

                            <input
                                id="type-name"
                                type="text"
                                maxLength={50}
                                placeholder="Enter leave type"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        name: e.target.value,
                                    })
                                }
                                required
                            />

                            <label htmlFor="payment-type">
                                Payment Type
                            </label>

                            <select
                                id="payment-type"
                                className="leave-type-select"
                                value={form.isPaid ? "Paid" : "Unpaid"}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        isPaid: e.target.value === "Paid",
                                    })
                                }
                            >
                                <option value="Paid">Paid</option>
                                <option value="Unpaid">Unpaid</option>
                            </select>

                            {form.isPaid && (
                                <>
                                    <label htmlFor="annual-limit">
                                        Annual Leave Limit *
                                    </label>

                                    <input
                                        id="annual-limit"
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        placeholder="Enter number of days"
                                        value={form.annualLimit}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                annualLimit: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                </>
                            )}

                            <label htmlFor="document-required">
                                Supporting Document Required
                            </label>

                            <select
                                id="document-required"
                                className="leave-type-select"
                                value={form.requiresDocument ? "Yes" : "No"}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        requiresDocument:
                                            e.target.value === "Yes",
                                    })
                                }
                            >
                                <option value="No">No</option>
                                <option value="Yes">Yes</option>
                            </select>

                            <div className="allocation-buttons">

                                <button
                                    type="button"
                                    className="allocation-cancel-btn"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="allocation-save-btn"
                                >
                                    {editingId !== null
                                        ? "Save Changes"
                                        : "Add Leave Type"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}