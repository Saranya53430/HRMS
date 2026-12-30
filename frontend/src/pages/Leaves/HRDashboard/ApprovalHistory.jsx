import { useState } from "react";
import { History } from "lucide-react";

export function ApprovalHistory({ requests = [] }) {

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const history = requests
        .filter(
            (request) =>
                request.status === "Approved" ||
                request.status === "Rejected"
        )
        .filter((request) => {

            const matchesSearch = request.employee
                .toLowerCase()
                .includes(search.trim().toLowerCase());

            const matchesStatus =
                status === "All" ||
                request.status === status;

            return matchesSearch && matchesStatus;
        })
        .sort(
            (a, b) =>
                new Date(b.actionDate || 0) -
                new Date(a.actionDate || 0)
        );

    return (
        <div className="leave-card approval-history">

            <div className="history-heading">
                <History size={22} />
                <h2>Approval History</h2>
            </div>

            <p className="leave-subtitle">
                View previously approved and rejected
                leave requests.
            </p>

            <div className="history-filters">

                <input
                    type="text"
                    placeholder="Search employee..."
                    aria-label="Search employee"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                />

                <select
                    aria-label="Filter by decision"
                    value={status}
                    onChange={(event) =>
                        setStatus(event.target.value)
                    }
                >
                    <option value="All">
                        All Decisions
                    </option>

                    <option value="Approved">
                        Approved
                    </option>

                    <option value="Rejected">
                        Rejected
                    </option>
                </select>

            </div>

            <div className="leave-table-wrapper">

                <table className="leave-table">

                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Leave Type</th>
                            <th>Days</th>
                            <th>Status</th>
                            <th>Action Date</th>
                            <th>Remarks</th>
                        </tr>
                    </thead>

                    <tbody>

                        {history.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="history-empty"
                                >
                                    No matching approval history.
                                </td>
                            </tr>
                        ) : (
                            history.map((request) => (

                                <tr key={request.id}>

                                    <td>
                                        {request.employee}
                                    </td>

                                    <td>
                                        {request.leaveType}
                                    </td>

                                    <td>
                                        {request.days}
                                    </td>

                                    <td>
                                        <span
                                            className={`leave-status ${request.status.toLowerCase()}`}
                                        >
                                            {request.status}
                                        </span>
                                    </td>

                                    <td>
                                        {request.actionDate
                                            ? new Date(
                                                request.actionDate
                                            ).toLocaleDateString(
                                                "en-GB",
                                                {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric"
                                                }
                                            )
                                            : "-"
                                        }
                                    </td>

                                    <td>
                                        {request.remarks || "-"}
                                    </td>

                                </tr>
                            ))
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}