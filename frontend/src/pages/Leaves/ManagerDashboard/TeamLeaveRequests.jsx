import { useState, useMemo, useEffect } from "react";
import {
    ClipboardList,
    Search,
    RotateCcw,
    Eye,
    Check,
    X,
    AlertCircle
} from "lucide-react";

import { EmptyState } from "../../../components/common";

import {
    formatDisplayDate,
    formatDurationLabel,
    getTeamMemberIds,
    getYearFromISO,
    findBalanceRecord
} from "./managerMockData";

const PAGE_SIZE = 6;

export function TeamLeaveRequests({
    state,
    onInspectRequest,
    onApproveRequest,
    onRejectRequest
}) {
    const [search, setSearch] = useState("");
    const [leaveTypeId, setLeaveTypeId] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

    const teamIds = useMemo(
        () => getTeamMemberIds(state.employees, state.currentManagerId),
        [state.employees, state.currentManagerId]
    );

    const employeeMap = useMemo(
        () =>
            Object.fromEntries(
                state.employees.map((emp) => [emp.employee_id, emp])
            ),
        [state.employees]
    );

    const leaveTypeMap = useMemo(
        () =>
            Object.fromEntries(
                state.leaveTypes.map((type) => [type.leave_type_id, type])
            ),
        [state.leaveTypes]
    );

    const filteredRequests = useMemo(() => {
        if (invalidDateRange) return [];

        const query = search.trim().toLowerCase();

        return state.requests
            .filter((req) => {
                // Only pending requests assigned to the current manager for direct reports (exclude self)
                if (req.status !== "Pending") return false;
                if (req.assigned_reviewer_id !== state.currentManagerId) return false;
                if (!teamIds.has(req.employee_id)) return false;
                if (req.employee_id === state.currentManagerId) return false;

                const emp = employeeMap[req.employee_id];
                const matchesSearch =
                    !query ||
                    req.employee_id.toLowerCase().includes(query) ||
                    (emp?.employee_name || "").toLowerCase().includes(query);

                const matchesType =
                    leaveTypeId === "All" ||
                    String(req.leave_type_id) === String(leaveTypeId);

                const matchesFrom = !fromDate || req.end_date >= fromDate;
                const matchesTo = !toDate || req.start_date <= toDate;

                return (
                    matchesSearch && matchesType && matchesFrom && matchesTo
                );
            })
            .sort((a, b) => a.start_date.localeCompare(b.start_date));
    }, [
        state.requests,
        state.currentManagerId,
        teamIds,
        employeeMap,
        search,
        leaveTypeId,
        fromDate,
        toDate,
        invalidDateRange
    ]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRequests.length / PAGE_SIZE)
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, leaveTypeId, fromDate, toDate]);

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const paginatedRequests = filteredRequests.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const resetFilters = () => {
        setSearch("");
        setLeaveTypeId("All");
        setFromDate("");
        setToDate("");
        setCurrentPage(1);
    };

    const getAvailableBalanceText = (req) => {
        const type = leaveTypeMap[req.leave_type_id];
        if (!type?.is_paid) return "Unpaid (N/A)";
        const balance = findBalanceRecord(
            state.balances,
            req.employee_id,
            req.leave_type_id,
            getYearFromISO(req.start_date)
        );
        if (!balance) return "No allocation";
        const remaining =
            Number(balance.allocated_days) - Number(balance.used_days);
        return `${remaining} days`;
    };

    return (
        <div className="manager-leave-section">
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <ClipboardList size={20} aria-hidden="true" />
                            <h2>Team Pending Leave Requests</h2>
                        </div>
                        <p className="leave-subtitle">
                            Showing only pending requests assigned to you for your direct reports. Single-stage approval workflow.
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="manager-leave-filters manager-leave-filters-requests">
                    <div className="manager-leave-field">
                        <label htmlFor="mgr-req-search">
                            Search Employee
                        </label>
                        <div className="manager-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="mgr-req-search"
                                type="text"
                                placeholder="Name or Employee ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-req-type">Leave Type</label>
                        <select
                            id="mgr-req-type"
                            value={leaveTypeId}
                            onChange={(e) => setLeaveTypeId(e.target.value)}
                        >
                            <option value="All">All Types</option>
                            {state.leaveTypes.map((type) => (
                                <option
                                    key={type.leave_type_id}
                                    value={type.leave_type_id}
                                >
                                    {type.leave_type_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-req-from">From Date</label>
                        <input
                            id="mgr-req-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-req-to">To Date</label>
                        <input
                            id="mgr-req-to"
                            type="date"
                            value={toDate}
                            min={fromDate || undefined}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        className="manager-leave-btn manager-leave-btn-full-mobile"
                        onClick={resetFilters}
                    >
                        <RotateCcw size={15} aria-hidden="true" />
                        Reset
                    </button>
                </div>

                {invalidDateRange && (
                    <div className="manager-leave-inline-error" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>To Date must be on or after From Date.</span>
                    </div>
                )}

                {paginatedRequests.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title="No pending leave requests found"
                        description={
                            invalidDateRange
                                ? "Adjust the date range so To Date is on or after From Date."
                                : "There are no pending assigned requests matching your current filters."
                        }
                    />
                ) : (
                    <>
                        <div className="manager-leave-table-scroll">
                            <table className="leave-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Employee Name</th>
                                        <th>Department</th>
                                        <th>Leave Type</th>
                                        <th>Start Date</th>
                                        <th>End Date</th>
                                        <th>Duration</th>
                                        <th>Available Balance</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedRequests.map((req) => {
                                        const emp = employeeMap[req.employee_id];
                                        const type =
                                            leaveTypeMap[req.leave_type_id];
                                        return (
                                            <tr key={req.request_id}>
                                                <td>
                                                    <span className="manager-leave-mono">
                                                        {req.request_id}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="manager-leave-emp-cell">
                                                        <span className="manager-leave-emp-name">
                                                            {emp?.employee_name ||
                                                                req.employee_id}
                                                        </span>
                                                        <span className="manager-leave-emp-sub">
                                                            {req.employee_id}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {emp?.department || "—"}
                                                </td>
                                                <td>
                                                    {type?.leave_type_name ||
                                                        "—"}
                                                </td>
                                                <td>
                                                    {formatDisplayDate(
                                                        req.start_date
                                                    )}
                                                </td>
                                                <td>
                                                    {formatDisplayDate(
                                                        req.end_date
                                                    )}
                                                </td>
                                                <td>
                                                    {formatDurationLabel(req)} (
                                                    {req.total_days}{" "}
                                                    {req.total_days === 1
                                                        ? "day"
                                                        : "days"}
                                                    )
                                                </td>
                                                <td>
                                                    {getAvailableBalanceText(
                                                        req
                                                    )}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`leave-status ${req.status.toLowerCase()}`}
                                                    >
                                                        {req.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="manager-leave-action-group">
                                                        <button
                                                            type="button"
                                                            className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-view"
                                                            onClick={() =>
                                                                onInspectRequest(
                                                                    req
                                                                )
                                                            }
                                                        >
                                                            <Eye
                                                                size={13}
                                                                aria-hidden="true"
                                                            />
                                                            View
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-approve"
                                                            onClick={() =>
                                                                onApproveRequest(
                                                                    req
                                                                )
                                                            }
                                                        >
                                                            <Check
                                                                size={13}
                                                                aria-hidden="true"
                                                            />
                                                            Approve
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-reject"
                                                            onClick={() =>
                                                                onRejectRequest(
                                                                    req
                                                                )
                                                            }
                                                        >
                                                            <X
                                                                size={13}
                                                                aria-hidden="true"
                                                            />
                                                            Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="manager-leave-pagination">
                            <p className="manager-leave-pagination-info">
                                Showing {startIndex + 1}–
                                {Math.min(
                                    startIndex + PAGE_SIZE,
                                    filteredRequests.length
                                )}{" "}
                                of {filteredRequests.length} pending requests
                            </p>

                            <div className="manager-leave-pagination-controls">
                                <button
                                    type="button"
                                    className="manager-leave-page-btn"
                                    disabled={safePage === 1}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.max(1, p - 1)
                                        )
                                    }
                                >
                                    Previous
                                </button>
                                {Array.from(
                                    { length: totalPages },
                                    (_, i) => i + 1
                                ).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        className={`manager-leave-page-btn ${
                                            pageNum === safePage
                                                ? "manager-leave-page-btn-active"
                                                : ""
                                        }`}
                                        onClick={() => setCurrentPage(pageNum)}
                                        aria-current={
                                            pageNum === safePage
                                                ? "page"
                                                : undefined
                                        }
                                    >
                                        {pageNum}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    className="manager-leave-page-btn"
                                    disabled={safePage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.min(totalPages, p + 1)
                                        )
                                    }
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
