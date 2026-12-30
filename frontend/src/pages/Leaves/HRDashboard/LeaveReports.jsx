import { useState } from "react";

import {
    Download,
    RotateCcw,
    ClipboardList,
    CheckCircle,
    XCircle,
    Clock
} from "lucide-react";

function parseLeaveDate(value) {
    if (!value) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const months = {
        Jan: "01", Feb: "02", Mar: "03",
        Apr: "04", May: "05", Jun: "06",
        Jul: "07", Aug: "08", Sep: "09",
        Oct: "10", Nov: "11", Dec: "12"
    };

    const [day, month, year] = value.trim().split(/\s+/);

    if (!day || !months[month] || !year) {
        return "";
    }

    return `${year}-${months[month]}-${day.padStart(2, "0")}`;
}

export function LeaveReports({ requests = [] }) {

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const invalidDates =
        startDate && endDate && startDate > endDate;

    const filteredRequests = requests.filter((request) => {

        if (invalidDates) return false;

        const matchesSearch = request.employee
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesStatus =
            status === "All" ||
            request.status === status;

        const requestStart = parseLeaveDate(
            request.startDate
        );

        const requestEnd = parseLeaveDate(
            request.endDate
        );

        const matchesStartDate =
            !startDate || requestEnd >= startDate;

        const matchesEndDate =
            !endDate ||
            (requestStart && requestStart <= endDate);

        return (
            matchesSearch &&
            matchesStatus &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    const approvedCount = filteredRequests.filter(
        (request) => request.status === "Approved"
    ).length;

    const rejectedCount = filteredRequests.filter(
        (request) => request.status === "Rejected"
    ).length;

    const pendingCount = filteredRequests.filter(
        (request) => request.status === "Pending"
    ).length;

    const summaryCards = [
        {
            title: "Total Requests",
            value: filteredRequests.length,
            icon: ClipboardList,
            color: "blue"
        },
        {
            title: "Approved",
            value: approvedCount,
            icon: CheckCircle,
            color: "green"
        },
        {
            title: "Rejected",
            value: rejectedCount,
            icon: XCircle,
            color: "red"
        },
        {
            title: "Pending",
            value: pendingCount,
            icon: Clock,
            color: "orange"
        }
    ];

    const resetFilters = () => {
        setSearch("");
        setStatus("All");
        setStartDate("");
        setEndDate("");
    };

    const downloadCSV = () => {

        if (filteredRequests.length === 0) {
            alert("No records available to download.");
            return;
        }

        const headers = [
            "Employee Name",
            "Department",
            "Leave Type",
            "Start Date",
            "End Date",
            "Days",
            "Status",
            "Remarks"
        ];

        const rows = filteredRequests.map((request) => [
            request.employee,
            request.department,
            request.leaveType,
            request.startDate,
            request.endDate,
            request.days,
            request.status,
            request.remarks || "-"
        ]);

        const escapeCSV = (value) => {
            let text = String(value ?? "");

            if (/^\s*[=+\-@]/.test(text) && text !== "-") {
                text = "'" + text;
            }

            return `"${text.replace(/"/g, '""')}"`;
        };

        const csvContent = [headers, ...rows]
            .map((row) => row.map(escapeCSV).join(","))
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF", csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "Leave_Report.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <div className="leave-reports">

            {/* Summary Cards */}

            <div className="hr-summary-grid">

                {summaryCards.map((card) => {

                    const Icon = card.icon;

                    return (
                        <div
                            className="hr-summary-item"
                            key={card.title}
                        >

                            <div
                                className={`hr-icon ${card.color}`}
                            >
                                <Icon size={23} />
                            </div>

                            <p>{card.title}</p>

                            <h2>{card.value}</h2>

                        </div>
                    );
                })}

            </div>

            {/* Report Section */}

            <div className="leave-card">

                <div className="leave-types-header">

                    <div>
                        <h2>Leave Reports</h2>

                        <p className="leave-subtitle">
                            View, filter and download employee
                            leave records.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="leave-type-add-btn"
                        onClick={downloadCSV}
                        disabled={
                            filteredRequests.length === 0
                        }
                    >
                        <Download size={18} />
                        Export CSV
                    </button>

                </div>

                {/* Filters */}

                <div className="report-filters">

                    <div className="report-field">

                        <label htmlFor="report-search">
                            Employee Name
                        </label>

                        <input
                            id="report-search"
                            type="text"
                            placeholder="Search employee..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                    </div>

                    <div className="report-field">

                        <label htmlFor="report-status">
                            Status
                        </label>

                        <select
                            id="report-status"
                            value={status}
                            onChange={(event) =>
                                setStatus(event.target.value)
                            }
                        >
                            <option value="All">
                                All Status
                            </option>

                            <option value="Pending">
                                Pending
                            </option>

                            <option value="Approved">
                                Approved
                            </option>

                            <option value="Rejected">
                                Rejected
                            </option>

                        </select>

                    </div>

                    <div className="report-field">

                        <label htmlFor="report-start">
                            From Date
                        </label>

                        <input
                            id="report-start"
                            type="date"
                            value={startDate}
                            onChange={(event) =>
                                setStartDate(event.target.value)
                            }
                        />

                    </div>

                    <div className="report-field">

                        <label htmlFor="report-end">
                            To Date
                        </label>

                        <input
                            id="report-end"
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(event) =>
                                setEndDate(event.target.value)
                            }
                        />

                    </div>

                    <button
                        type="button"
                        className="report-reset-btn"
                        onClick={resetFilters}
                    >
                        <RotateCcw size={16} />
                        Reset
                    </button>

                </div>

                {invalidDates && (
                    <p className="report-error">
                        To Date must be on or after From Date.
                    </p>
                )}

                {/* Report Table */}

                <div className="leave-table-wrapper">

                    <table className="leave-table">

                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Department</th>
                                <th>Leave Type</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Days</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredRequests.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="report-empty"
                                    >
                                        No leave records found.
                                    </td>
                                </tr>
                            ) : (
                                filteredRequests.map((request) => (

                                    <tr key={request.id}>

                                        <td>{request.employee}</td>

                                        <td>{request.department}</td>

                                        <td>{request.leaveType}</td>

                                        <td>{request.startDate}</td>

                                        <td>{request.endDate}</td>

                                        <td>{request.days}</td>

                                        <td>
                                            <span
                                                className={`leave-status ${request.status.toLowerCase()}`}
                                            >
                                                {request.status}
                                            </span>
                                        </td>

                                    </tr>

                                ))
                            )}

                        </tbody>

                    </table>

                </div>

                <p className="report-count">
                    Showing {filteredRequests.length} of{" "}
                    {requests.length} records
                </p>

            </div>

        </div>
    );
}