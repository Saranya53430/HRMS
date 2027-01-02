import { useState, useMemo, useEffect } from "react";
import {
    History,
    Search,
    RotateCcw,
    Eye,
    Lock,
    AlertCircle
} from "lucide-react";

import { Modal, EmptyState, Button, Badge } from "../../../components/common";

import {
    AUDIT_ACTION_TYPES,
    formatDateTime,
    parseLeaveDate
} from "./adminMockData";

const PAGE_SIZE = 6;

const ROLE_TONES = {
    Admin: "indigo",
    HR: "emerald",
    Manager: "amber",
    Employee: "sky"
};

export function AuditLogs({ logs = [] }) {
    const [search, setSearch] = useState("");
    const [actionType, setActionType] = useState("All");
    const [userRole, setUserRole] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedLog, setSelectedLog] = useState(null);

    const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

    const availableRoles = useMemo(() => {
        const set = new Set(logs.map((log) => log.userRole));
        return Array.from(set).sort();
    }, [logs]);

    const filteredLogs = useMemo(() => {
        if (invalidDateRange) return [];

        const query = search.trim().toLowerCase();

        return logs
            .filter((log) => {
                const matchesSearch =
                    !query ||
                    log.id.toLowerCase().includes(query) ||
                    log.performedBy.toLowerCase().includes(query) ||
                    log.employee.toLowerCase().includes(query) ||
                    log.actionType.toLowerCase().includes(query) ||
                    log.remarks.toLowerCase().includes(query);

                const matchesAction =
                    actionType === "All" || log.actionType === actionType;

                const matchesRole =
                    userRole === "All" || log.userRole === userRole;

                const logDate = parseLeaveDate(log.actionDateTime);
                const matchesFrom = !fromDate || (logDate && logDate >= fromDate);
                const matchesTo = !toDate || (logDate && logDate <= toDate);

                return (
                    matchesSearch &&
                    matchesAction &&
                    matchesRole &&
                    matchesFrom &&
                    matchesTo
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.actionDateTime).getTime() -
                    new Date(a.actionDateTime).getTime()
            );
    }, [logs, search, actionType, userRole, fromDate, toDate, invalidDateRange]);

    const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));

    useEffect(() => {
        setCurrentPage(1);
    }, [search, actionType, userRole, fromDate, toDate]);

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const paginatedLogs = filteredLogs.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const resetFilters = () => {
        setSearch("");
        setActionType("All");
        setUserRole("All");
        setFromDate("");
        setToDate("");
        setCurrentPage(1);
    };

    return (
        <div className="admin-leave-section">
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <History size={20} aria-hidden="true" />
                            <h2>Leave Management Audit Logs</h2>
                        </div>
                        <p className="leave-subtitle">
                            Read-only trail of leave submissions, decisions, policies and holiday updates. Mock frontend records pending final database audit schema.
                        </p>
                    </div>
                    <span className="admin-leave-readonly-note">
                        <Lock size={13} aria-hidden="true" />
                        Immutable mock log
                    </span>
                </div>

                {/* Filters */}
                <div className="admin-leave-filters admin-leave-filters-audit">
                    <div className="admin-leave-field">
                        <label htmlFor="admin-audit-search">Search Logs</label>
                        <div className="admin-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="admin-audit-search"
                                type="text"
                                placeholder="Log ID, user, employee..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-audit-action">Action Type</label>
                        <select
                            id="admin-audit-action"
                            value={actionType}
                            onChange={(e) => setActionType(e.target.value)}
                        >
                            <option value="All">All Actions</option>
                            {AUDIT_ACTION_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-audit-role">User Role</label>
                        <select
                            id="admin-audit-role"
                            value={userRole}
                            onChange={(e) => setUserRole(e.target.value)}
                        >
                            <option value="All">All Roles</option>
                            {availableRoles.map((role) => (
                                <option key={role} value={role}>
                                    {role}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-audit-from">From Date</label>
                        <input
                            id="admin-audit-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-audit-to">To Date</label>
                        <input
                            id="admin-audit-to"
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

                {paginatedLogs.length === 0 ? (
                    <EmptyState
                        icon={History}
                        title="No audit logs found"
                        description="Adjust or reset your filters to view matching leave activity logs."
                    />
                ) : (
                    <>
                        <div className="admin-leave-table-scroll">
                            <table className="leave-table">
                                <thead>
                                    <tr>
                                        <th>Log ID</th>
                                        <th>Action Date & Time</th>
                                        <th>Action Performed By</th>
                                        <th>User Role</th>
                                        <th>Employee Name</th>
                                        <th>Action Type</th>
                                        <th>Previous Status</th>
                                        <th>New Status</th>
                                        <th>Remarks</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedLogs.map((log) => (
                                        <tr key={log.id}>
                                            <td>
                                                <span className="admin-leave-mono">
                                                    {log.id}
                                                </span>
                                            </td>
                                            <td>
                                                {formatDateTime(
                                                    log.actionDateTime
                                                )}
                                            </td>
                                            <td className="admin-leave-emp-name">
                                                {log.performedBy}
                                            </td>
                                            <td>
                                                <Badge
                                                    tone={
                                                        ROLE_TONES[
                                                            log.userRole
                                                        ] || "neutral"
                                                    }
                                                >
                                                    {log.userRole}
                                                </Badge>
                                            </td>
                                            <td>{log.employee}</td>
                                            <td>{log.actionType}</td>
                                            <td>{log.previousStatus}</td>
                                            <td>{log.newStatus}</td>
                                            <td className="admin-leave-remarks-cell">
                                                {log.remarks}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-leave-view-btn"
                                                    onClick={() =>
                                                        setSelectedLog(log)
                                                    }
                                                >
                                                    <Eye
                                                        size={14}
                                                        aria-hidden="true"
                                                    />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="admin-leave-pagination">
                            <p className="admin-leave-pagination-info">
                                Showing {startIndex + 1}–
                                {Math.min(
                                    startIndex + PAGE_SIZE,
                                    filteredLogs.length
                                )}{" "}
                                of {filteredLogs.length} audit records
                            </p>

                            <div className="admin-leave-pagination-controls">
                                <button
                                    type="button"
                                    className="admin-leave-page-btn"
                                    disabled={safePage === 1}
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.max(1, page - 1)
                                        )
                                    }
                                >
                                    Previous
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, idx) => idx + 1
                                ).map((pageNumber) => (
                                    <button
                                        key={pageNumber}
                                        type="button"
                                        className={`admin-leave-page-btn ${
                                            pageNumber === safePage
                                                ? "admin-leave-page-btn-active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setCurrentPage(pageNumber)
                                        }
                                        aria-current={
                                            pageNumber === safePage
                                                ? "page"
                                                : undefined
                                        }
                                    >
                                        {pageNumber}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    className="admin-leave-page-btn"
                                    disabled={safePage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.min(totalPages, page + 1)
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

            {/* Audit Log Details Modal */}
            <Modal
                isOpen={Boolean(selectedLog)}
                onClose={() => setSelectedLog(null)}
                title={
                    selectedLog
                        ? `Audit Record ${selectedLog.id}`
                        : "Audit Log Details"
                }
                subtitle="Read-only leave management activity entry"
                footer={
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedLog(null)}
                    >
                        Close
                    </Button>
                }
            >
                {selectedLog && (
                    <div className="admin-leave-modal-body">
                        <div className="admin-leave-detail-grid">
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Log ID
                                </span>
                                <span className="admin-leave-detail-value admin-leave-mono">
                                    {selectedLog.id}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Date & Time
                                </span>
                                <span className="admin-leave-detail-value">
                                    {formatDateTime(selectedLog.actionDateTime)}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Performed By
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.performedBy}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    User Role
                                </span>
                                <span className="admin-leave-detail-value">
                                    <Badge
                                        tone={
                                            ROLE_TONES[selectedLog.userRole] ||
                                            "neutral"
                                        }
                                    >
                                        {selectedLog.userRole}
                                    </Badge>
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Employee
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.employee}
                                    {selectedLog.employeeId &&
                                    selectedLog.employeeId !== "-"
                                        ? ` (${selectedLog.employeeId})`
                                        : ""}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Action Type
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.actionType}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Previous Status
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.previousStatus}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    New Status
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.newStatus}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item admin-leave-detail-item-full">
                                <span className="admin-leave-detail-label">
                                    Remarks
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedLog.remarks}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
