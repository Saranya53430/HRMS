import { useState, useMemo } from "react";
import {
    Download,
    RotateCcw,
    ClipboardList,
    CheckCircle,
    XCircle,
    Clock,
    Search,
    FileText,
    AlertCircle
} from "lucide-react";

import { EmptyState } from "../../../components/common";

import {
    parseLeaveDate,
    formatDisplayDate,
    downloadCSVFile
} from "./adminMockData";

export function AdminReports({
    requests = [],
    departments = [],
    leaveTypes = []
}) {
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("All");
    const [leaveType, setLeaveType] = useState("All");
    const [status, setStatus] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

    const filteredRequests = useMemo(() => {
        if (invalidDateRange) return [];

        const query = search.trim().toLowerCase();

        return requests
            .filter((request) => {
                const matchesSearch =
                    !query ||
                    request.employee.toLowerCase().includes(query) ||
                    request.employeeId.toLowerCase().includes(query);

                const matchesDept =
                    department === "All" || request.department === department;

                const matchesType =
                    leaveType === "All" || request.leaveType === leaveType;

                const matchesStatus =
                    status === "All" || request.status === status;

                const reqStart = parseLeaveDate(request.startDate);
                const reqEnd = parseLeaveDate(request.endDate);

                const matchesFrom = !fromDate || (reqEnd && reqEnd >= fromDate);
                const matchesTo = !toDate || (reqStart && reqStart <= toDate);

                return (
                    matchesSearch &&
                    matchesDept &&
                    matchesType &&
                    matchesStatus &&
                    matchesFrom &&
                    matchesTo
                );
            })
            .sort(
                (a, b) =>
                    parseLeaveDate(b.startDate).localeCompare(
                        parseLeaveDate(a.startDate)
                    )
            );
    }, [
        requests,
        search,
        department,
        leaveType,
        status,
        fromDate,
        toDate,
        invalidDateRange
    ]);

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
            title: "Total Leave Requests",
            value: filteredRequests.length,
            icon: ClipboardList,
            iconClass: "hr-icon blue"
        },
        {
            title: "Approved Requests",
            value: approvedCount,
            icon: CheckCircle,
            iconClass: "hr-icon green"
        },
        {
            title: "Rejected Requests",
            value: rejectedCount,
            icon: XCircle,
            iconClass: "hr-icon red"
        },
        {
            title: "Pending Requests",
            value: pendingCount,
            icon: Clock,
            iconClass: "hr-icon orange"
        }
    ];

    const resetFilters = () => {
        setSearch("");
        setDepartment("All");
        setLeaveType("All");
        setStatus("All");
        setFromDate("");
        setToDate("");
    };

    const handleExportCSV = () => {
        if (filteredRequests.length === 0) {
            alert("No records available to export.");
            return;
        }

        const headers = [
            "Request ID",
            "Employee ID",
            "Employee Name",
            "Department",
            "Leave Type",
            "Start Date",
            "End Date",
            "Total Days",
            "Status",
            "Reviewed By",
            "Remarks"
        ];

        const rows = filteredRequests.map((request) => [
            request.id,
            request.employeeId,
            request.employee,
            request.department,
            request.leaveType,
            formatDisplayDate(request.startDate),
            formatDisplayDate(request.endDate),
            request.days,
            request.status,
            request.reviewedBy || "-",
            request.remarks || "-"
        ]);

        downloadCSVFile("Admin_Leave_Report.csv", headers, rows);
    };

    return (
        <div className="admin-leave-section">
            {/* Dynamic Summary Cards */}
            <div className="hr-summary-grid">
                {summaryCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div className="hr-summary-item" key={card.title}>
                            <div className={card.iconClass}>
                                <Icon size={23} aria-hidden="true" />
                            </div>
                            <p>{card.title}</p>
                            <h2>{card.value}</h2>
                        </div>
                    );
                })}
            </div>

            {/* Report Card */}
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <FileText size={20} aria-hidden="true" />
                            <h2>Organization Leave Reports</h2>
                        </div>
                        <p className="leave-subtitle">
                            Filter organization-wide leave records and export matching results to Excel-compatible CSV.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-leave-btn admin-leave-btn-primary admin-leave-btn-full-mobile"
                        onClick={handleExportCSV}
                        disabled={filteredRequests.length === 0}
                    >
                        <Download size={16} aria-hidden="true" />
                        Export CSV
                    </button>
                </div>

                {/* Filters */}
                <div className="admin-leave-filters admin-leave-filters-reports">
                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-search">
                            Employee Name or ID
                        </label>
                        <div className="admin-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="admin-report-search"
                                type="text"
                                placeholder="Search name or ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-dept">Department</label>
                        <select
                            id="admin-report-dept"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                        >
                            <option value="All">All Departments</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.name}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-type">Leave Type</label>
                        <select
                            id="admin-report-type"
                            value={leaveType}
                            onChange={(e) => setLeaveType(e.target.value)}
                        >
                            <option value="All">All Types</option>
                            {leaveTypes.map((type) => (
                                <option key={type.id} value={type.name}>
                                    {type.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-status">Status</label>
                        <select
                            id="admin-report-status"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-from">From Date</label>
                        <input
                            id="admin-report-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-report-to">To Date</label>
                        <input
                            id="admin-report-to"
                            type="date"
                            value={toDate}
                            min={fromDate || undefined}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        className="admin-leave-btn admin-leave-btn-full-mobile"
                        onClick={resetFilters}
                    >
                        <RotateCcw size={15} aria-hidden="true" />
                        Reset
                    </button>
                </div>

                {invalidDateRange && (
                    <div className="admin-leave-inline-error" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>To Date must be on or after From Date.</span>
                    </div>
                )}

                {filteredRequests.length === 0 ? (
                    <EmptyState
                        icon={FileText}
                        title="No leave records match your filters"
                        description={
                            invalidDateRange
                                ? "Ensure To Date is on or after From Date."
                                : "Try adjusting your search or resetting the report filters."
                        }
                    />
                ) : (
                    <>
                        <div className="admin-leave-table-scroll">
                            <table className="leave-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Employee</th>
                                        <th>Department</th>
                                        <th>Leave Type</th>
                                        <th>Start Date</th>
                                        <th>End Date</th>
                                        <th>Days</th>
                                        <th>Status</th>
                                        <th>Reviewed By</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRequests.map((request) => (
                                        <tr key={request.id}>
                                            <td>
                                                <span className="admin-leave-mono">
                                                    {request.id}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="admin-leave-emp-cell">
                                                    <span className="admin-leave-emp-name">
                                                        {request.employee}
                                                    </span>
                                                    <span className="admin-leave-emp-id">
                                                        {request.employeeId}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{request.department}</td>
                                            <td>{request.leaveType}</td>
                                            <td>
                                                {formatDisplayDate(
                                                    request.startDate
                                                )}
                                            </td>
                                            <td>
                                                {formatDisplayDate(
                                                    request.endDate
                                                )}
                                            </td>
                                            <td>{request.days}</td>
                                            <td>
                                                <span
                                                    className={`leave-status ${request.status.toLowerCase()}`}
                                                >
                                                    {request.status}
                                                </span>
                                            </td>
                                            <td>{request.reviewedBy || "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="report-count">
                            Showing {filteredRequests.length} of{" "}
                            {requests.length} records
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
