import { useState } from "react";
import { Search, Pencil } from "lucide-react";

export function LeaveAllocations({ allocations = [], onUpdate }) {

    const [search, setSearch] = useState("");
    const [leaveType, setLeaveType] = useState("All");
    const [selected, setSelected] = useState(null);
    const [newAllocation, setNewAllocation] = useState("");

    const leaveTypes = [
        ...new Set(allocations.map((item) => item.leaveType))
    ];

    const filteredAllocations = allocations.filter((item) => {

        const matchesSearch =
            item.employee.toLowerCase().includes(search.toLowerCase()) ||
            item.employeeId.toLowerCase().includes(search.toLowerCase());

        const matchesType =
            leaveType === "All" || item.leaveType === leaveType;

        return matchesSearch && matchesType;
    });

    const handleEdit = (item) => {
        setSelected(item);
        setNewAllocation(item.allocated);
    };

    const handleSave = () => {

        const value = Number(newAllocation);

        if (
            newAllocation === "" ||
            !Number.isFinite(value) ||
            value < 0 ||
            !Number.isInteger(value * 2)
        ) {
            alert("Enter a valid number in whole or half days.");
            return;
        }

        if (value < selected.used) {
            alert("Allocated leave cannot be less than used leave.");
            return;
        }

        onUpdate(selected.id, value);

        setSelected(null);
        setNewAllocation("");

        alert("Leave allocation updated successfully!");
    };

    return (
        <div className="leave-card">

            <h2>Leave Allocations</h2>

            <p className="leave-subtitle">
                Manage employee leave entitlements and available balances.
            </p>

            {/* Search and Filter */}

            <div className="allocation-filters">

                <div className="allocation-search">

                    <Search size={18} />

                    <input
                        type="search"
                        placeholder="Search employee name or ID..."
                        aria-label="Search employees"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                </div>

                <select
                    value={leaveType}
                    aria-label="Filter leave type"
                    onChange={(e) => setLeaveType(e.target.value)}
                >
                    <option value="All">All Leave Types</option>

                    {leaveTypes.map((type) => (
                        <option key={type} value={type}>
                            {type}
                        </option>
                    ))}

                </select>

            </div>

            {/* Allocation Table */}

            <div className="leave-table-wrapper">

                <table className="leave-table">

                    <thead>
                        <tr>
                            <th>Employee ID</th>
                            <th>Employee Name</th>
                            <th>Department</th>
                            <th>Leave Type</th>
                            <th>Allocated</th>
                            <th>Used</th>
                            <th>Remaining</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredAllocations.map((item) => (

                            <tr key={item.id}>

                                <td>{item.employeeId}</td>
                                <td>{item.employee}</td>
                                <td>{item.department}</td>
                                <td>{item.leaveType}</td>
                                <td>{item.allocated}</td>
                                <td>{item.used}</td>

                                <td>
                                    <span className="allocation-remaining">
                                        {item.allocated - item.used}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        type="button"
                                        className="allocation-edit-btn"
                                        onClick={() => handleEdit(item)}
                                    >
                                        <Pencil size={15} />
                                        Edit
                                    </button>
                                </td>

                            </tr>
                        ))}

                        {filteredAllocations.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    style={{
                                        textAlign: "center",
                                        padding: "30px"
                                    }}
                                >
                                    No employees found.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

            {/* Edit Allocation Popup */}

            {selected && (

                <div className="allocation-overlay">

                    <div
                        className="allocation-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit leave allocation"
                    >

                        <h2>Edit Leave Allocation</h2>

                        <p>
                            <strong>Employee:</strong> {selected.employee}
                        </p>

                        <p>
                            <strong>Department:</strong> {selected.department}
                        </p>

                        <p>
                            <strong>Leave Type:</strong> {selected.leaveType}
                        </p>

                        <p>
                            <strong>Current Allocation:</strong> {selected.allocated}
                        </p>

                        <p>
                            <strong>Used Days:</strong> {selected.used}
                        </p>

                        <label htmlFor="allocation-days">
                            New Annual Allocation
                        </label>

                        <input
                            id="allocation-days"
                            type="number"
                            min={selected.used}
                            step="0.5"
                            value={newAllocation}
                            onChange={(e) =>
                                setNewAllocation(e.target.value)
                            }
                        />

                        <div className="allocation-preview">
                            Remaining Days: {
                                newAllocation !== "" &&
                                    Number(newAllocation) >= selected.used
                                    ? Number(newAllocation) - selected.used
                                    : "Invalid allocation"
                            }
                        </div>

                        <div className="allocation-buttons">

                            <button
                                type="button"
                                className="allocation-cancel-btn"
                                onClick={() => setSelected(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="allocation-save-btn"
                                onClick={handleSave}
                            >
                                Save Changes
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}