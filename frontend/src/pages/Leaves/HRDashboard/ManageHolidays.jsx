import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

export function ManageHolidays({
    holidays = [],
    setHolidays
}) {

    // Component states

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [name, setName] = useState("");
    const [date, setDate] = useState("");

    // Ensure holidays is an array

    const safeHolidays = Array.isArray(holidays)
        ? holidays.filter(
            (holiday) => holiday && typeof holiday === "object"
        )
        : [];

    // Open add holiday popup

    const openAddModal = () => {
        setEditingId(null);
        setName("");
        setDate("");
        setShowModal(true);
    };

    // Open edit holiday popup

    const openEditModal = (holiday) => {
        setEditingId(holiday.id);
        setName(holiday.name || "");
        setDate(holiday.date || "");
        setShowModal(true);
    };

    // Close popup

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setName("");
        setDate("");
    };

    // Save holiday

    const handleSave = (event) => {

        event.preventDefault();

        if (!name.trim() || !date) {
            alert("Please fill in all required fields.");
            return;
        }

        if (typeof setHolidays !== "function") {
            alert("Unable to update holidays.");
            return;
        }

        // Check duplicate holidays

        const duplicate = safeHolidays.some(
            (holiday) =>
                holiday.id !== editingId &&
                holiday.date === date &&
                String(holiday.name || "")
                    .trim()
                    .toLowerCase() ===
                name.trim().toLowerCase()
        );

        if (duplicate) {
            alert("This holiday already exists.");
            return;
        }

        // Update existing holiday

        if (editingId !== null) {

            setHolidays((previous) => {

                const current = Array.isArray(previous)
                    ? previous
                    : [];

                return current.map((holiday) =>
                    holiday?.id === editingId
                        ? {
                            ...holiday,
                            name: name.trim(),
                            date: date
                        }
                        : holiday
                );
            });

        } else {

            // Add new holiday

            const newHoliday = {
                id: Date.now(),
                name: name.trim(),
                date: date
            };

            setHolidays((previous) => [
                ...(Array.isArray(previous) ? previous : []),
                newHoliday
            ]);
        }

        closeModal();
    };

    // Delete holiday

    const handleDelete = (holiday) => {

        if (typeof setHolidays !== "function") {
            alert("Unable to delete holiday.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${holiday.name}?`
        );

        if (!confirmed) return;

        setHolidays((previous) => {

            const current = Array.isArray(previous)
                ? previous
                : [];

            return current.filter(
                (item) => item?.id !== holiday.id
            );
        });
    };

    // Sort holidays by date

    const sortedHolidays = [...safeHolidays].sort(
        (a, b) =>
            String(a.date || "").localeCompare(
                String(b.date || "")
            )
    );

    // Format holiday date

    const formatDate = (value) => {

        if (!value) return "-";

        const holidayDate = new Date(`${value}T00:00:00`);

        if (Number.isNaN(holidayDate.getTime())) {
            return "-";
        }

        return holidayDate.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Get day of the week

    const getDay = (value) => {

        if (!value) return "-";

        const holidayDate = new Date(`${value}T00:00:00`);

        if (Number.isNaN(holidayDate.getTime())) {
            return "-";
        }

        return holidayDate.toLocaleDateString("en-GB", {
            weekday: "long"
        });
    };

    return (
        <div className="leave-card">

            {/* Holiday Header */}

            <div className="leave-types-header">

                <div>

                    <h2>Holiday Calendar</h2>

                    <p className="leave-subtitle">
                        Manage company holidays and scheduled
                        non-working days.
                    </p>

                </div>

                <button
                    type="button"
                    className="leave-type-add-btn"
                    onClick={openAddModal}
                >
                    <Plus size={18} />
                    Add Holiday
                </button>

            </div>

            {/* Holiday Table */}

            <div className="leave-table-wrapper">

                <table className="leave-table">

                    <thead>
                        <tr>
                            <th>Sl No.</th>
                            <th>Holiday Name</th>
                            <th>Date</th>
                            <th>Day</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {sortedHolidays.length === 0 ? (

                            <tr>
                                <td
                                    colSpan={5}
                                    className="hr-empty"
                                >
                                    No holidays available.
                                </td>
                            </tr>

                        ) : (

                            sortedHolidays.map(
                                (holiday, index) => (

                                    <tr key={holiday.id}>

                                        <td>
                                            {index + 1}
                                        </td>

                                        <td>
                                            {holiday.name || "-"}
                                        </td>

                                        <td>
                                            {formatDate(holiday.date)}
                                        </td>

                                        <td>
                                            {getDay(holiday.date)}
                                        </td>

                                        <td>

                                            <div className="hr-actions">

                                                <button
                                                    type="button"
                                                    className="allocation-edit-btn"
                                                    onClick={() =>
                                                        openEditModal(holiday)
                                                    }
                                                >
                                                    <Pencil size={15} />
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="hr-reject-btn"
                                                    onClick={() =>
                                                        handleDelete(holiday)
                                                    }
                                                >
                                                    <Trash2 size={15} />
                                                    Delete
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                )
                            )

                        )}

                    </tbody>

                </table>

            </div>

            {/* Add and Edit Holiday Popup */}

            {showModal && (

                <div className="allocation-overlay">

                    <form
                        className="allocation-modal"
                        onSubmit={handleSave}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="holiday-modal-title"
                    >

                        <h2 id="holiday-modal-title">
                            {editingId !== null
                                ? "Edit Holiday"
                                : "Add Holiday"}
                        </h2>

                        <p>
                            Enter the company holiday details.
                        </p>

                        <label htmlFor="holiday-name">
                            Holiday Name *
                        </label>

                        <input
                            id="holiday-name"
                            type="text"
                            placeholder="Enter holiday name"
                            value={name}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                            required
                        />

                        <label htmlFor="holiday-date">
                            Holiday Date *
                        </label>

                        <input
                            id="holiday-date"
                            type="date"
                            value={date}
                            onChange={(event) =>
                                setDate(event.target.value)
                            }
                            required
                        />

                        {/* Popup Buttons */}

                        <div className="allocation-buttons">

                            <button
                                type="button"
                                className="allocation-cancel-btn"
                                onClick={closeModal}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="allocation-save-btn"
                            >
                                {editingId !== null
                                    ? "Update Holiday"
                                    : "Save Holiday"}
                            </button>

                        </div>

                    </form>

                </div>

            )}

        </div>
    );
}