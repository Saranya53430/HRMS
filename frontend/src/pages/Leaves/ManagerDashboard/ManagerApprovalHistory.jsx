import { useState, useMemo, useEffect } from "react";
import {
    History,
    Search,
    RotateCcw,
    Eye,
    AlertCircle
} from "lucide-react";

import { Modal, EmptyState, Button } from "../../../components/common";

import {
    formatDateTime,
    formatDateRange,
    formatDurationLabel
} from "./managerMockData";

const PAGE_SIZE = 6;

export function ManagerApprovalHistory({ state }) {
    const [search, setSearch] = useState("");
    const [decision, setDecision] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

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

    const requestMap = useMemo(
        () =>
            Object.fromEntries(
                state.requests.map((req) => [req.request_id, req])
            ),
        [state.requests]
    );

    const filteredApprovals = useMemo(() => {
        if (invalidDateRange) return [];

        const query = search.trim().toLowerCase();

        return state.approvals
            .filter((apr) => {
                // Only decisions made by the current manager
                if (apr.reviewer_id !== state.currentManagerId) return false;

                const req = requestMap[apr.request_id];
                const emp = req ? employeeMap[req.employee_id] : null;

                const matchesSearch =
                    !query ||
                    apr.request_id.toLowerCase().includes(query) ||
                    (emp?.employee_name || "").toLowerCase().includes(query) ||
                    (emp?.employee_id || "").toLowerCase().includes(query);

                const matchesDecision =
                    decision === "All" || apr.decision === decision;

                const actionDateISO = String(apr.action_date || "").slice(0, 10);
                const matchesFrom = !fromDate || actionDateISO >= fromDate;
                const matchesTo = !toDate || actionDateISO <= toDate;

                return (
                    matchesSearch &&
                    matchesDecision &&
                    matchesFrom &&
                    matchesTo
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.action_date).getTime() -
                    new Date(a.action_date).getTime()
            );
    }, [
        state.approvals,
        state.currentManagerId,
        requestMap,
        employeeMap,
        search,
        decision,
        fromDate,
        toDate,
        invalidDateRange
    ]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredApprovals.length / PAGE_SIZE)
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, decision, fromDate, toDate]);

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const paginatedApprovals = filteredApprovals.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const resetFilters = () => {
        setSearch("");
        setDecision("All");
        setFromDate("");
        setToDate("");
        setCurrentPage(1);
    };

    return (
        <div className="manager-leave-section">
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <History size={20} aria-hidden="true" />
                            <h2>Approval History</h2>
                        </div>
                        <p className="leave-subtitle">
                            Read-only record of all leave decisions made by you. New approvals and rejections appear here automatically.
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="manager-leave-filters manager-leave-filters-history">
                    <div className="manager-leave-field">
                        <label htmlFor="mgr-hist-search">
                            Search Employee
                        </label>
                        <div className="manager-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="mgr-hist-search"
                                type="text"
                                placeholder="Name, Employee ID or Request ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-hist-decision">Decision</label>
                        <select
                            id="mgr-hist-decision"
                            value={decision}
                            onChange={(e) => setDecision(e.target.value)}
                        >
                            <option value="All">All Decisions</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-hist-from">From Date</label>
                        <input
                            id="mgr-hist-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-hist-to">To Date</label>
                        <input
                            id="mgr-hist-to"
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

                {paginatedApprovals.length === 0 ? (
                    <EmptyState
                        icon={History}
                        title="No approval history found"
                        description="Adjust or reset your filters to view past decisions."
                    />
                ) : (
                    <>
                        <div className="manager-leave-table-scroll">
                            <table className="leave-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Employee Name</th>
                                        <th>Leave Type</th>
                                        <th>Duration</th>
                                        <th>Total Days</th>
                                        <th>Decision</th>
                                        <th>Decision Date</th>
                                        <th>Remarks</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedApprovals.map((apr) => {
                                        const req = requestMap[apr.request_id];
                                        const emp = req
                                            ? employeeMap[req.employee_id]
                                            : null;
                                        const type = req
                                            ? leaveTypeMap[req.leave_type_id]
                                            : null;

                                        return (
                                            <tr key={apr.approval_id}>
                                                <td>
                                                    <span className="manager-leave-mono">
                                                        {apr.request_id}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="manager-leave-emp-cell">
                                                        <span className="manager-leave-emp-name">
                                                            {emp?.employee_name ||
                                                                "—"}
                                                        </span>
                                                        <span className="manager-leave-emp-sub">
                                                            {emp?.employee_id ||
                                                                ""}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {type?.leave_type_name ||
                                                        "—"}
                                                </td>
                                                <td>
                                                    {formatDurationLabel(req)}
                                                </td>
                                                <td>
                                                    {req?.total_days ?? "—"}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`leave-status ${apr.decision.toLowerCase()}`}
                                                    >
                                                        {apr.decision}
                                                    </span>
                                                </td>
                                                <td>
                                                    {formatDateTime(
                                                        apr.action_date
                                                    )}
                                                </td>
                                                <td className="manager-leave-remarks-cell">
                                                    {apr.remarks || "—"}
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-view"
                                                        onClick={() =>
                                                            setSelectedRecord(
                                                                apr
                                                            )
                                                        }
                                                    >
                                                        <Eye
                                                            size={13}
                                                            aria-hidden="true"
                                                        />
                                                        Details
                                                    </button>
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
                                    filteredApprovals.length
                                )}{" "}
                                of {filteredApprovals.length} decisions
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

            {/* Read-only Decision Details Modal */}
            <Modal
                isOpen={Boolean(selectedRecord)}
                onClose={() => setSelectedRecord(null)}
                title={
                    selectedRecord
                        ? `Decision ${selectedRecord.approval_id}`
                        : "Approval Details"
                }
                subtitle="Read-only manager approval record"
                footer={
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedRecord(null)}
                    >
                        Close
                    </Button>
                }
            >
                {selectedRecord && (() => {
                    const req = requestMap[selectedRecord.request_id];
                    const emp = req ? employeeMap[req.employee_id] : null;
                    const type = req ? leaveTypeMap[req.leave_type_id] : null;

                    return (
                        <div className="manager-leave-modal-body">
                            <div className="manager-leave-detail-grid">
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Approval ID
                                    </span>
                                    <span className="manager-leave-detail-value manager-leave-mono">
                                        {selectedRecord.approval_id}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Request ID
                                    </span>
                                    <span className="manager-leave-detail-value manager-leave-mono">
                                        {selectedRecord.request_id}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Employee
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {emp?.employee_name} ({emp?.employee_id})
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Leave Type
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {type?.leave_type_name}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Dates
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {req
                                            ? formatDateRange(
                                                  req.start_date,
                                                  req.end_date
                                              )
                                            : "—"}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Duration
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {formatDurationLabel(req)} (
                                        {req?.total_days} days)
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Decision
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        <span
                                            className={`leave-status ${selectedRecord.decision.toLowerCase()}`}
                                        >
                                            {selectedRecord.decision}
                                        </span>
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Decision Date
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {formatDateTime(
                                            selectedRecord.action_date
                                        )}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item manager-leave-detail-full">
                                    <span className="manager-leave-detail-label">
                                        Remarks
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {selectedRecord.remarks || "—"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </Modal>
        </div>
    );
}
