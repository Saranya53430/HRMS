import { useState, useMemo, useEffect } from "react";
import {
    Search,
    RotateCcw,
    Eye,
    ClipboardList,
    Lock,
    AlertCircle
} from "lucide-react";

import { Modal, EmptyState, Button } from "../../../components/common";

import {
    parseLeaveDate,
    formatDisplayDate,
    formatDateTime
} from "./adminMockData";

const PAGE_SIZE = 6;

export function LeaveMonitoring({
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
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedRequest, setSelectedRequest] = useState(null);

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

    const totalPages = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));

    useEffect(() => {
        setCurrentPage(1);
    }, [search, department, leaveType, status, fromDate, toDate]);

    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const paginatedRequests = filteredRequests.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const resetFilters = () => {
        setSearch("");
        setDepartment("All");
        setLeaveType("All");
        setStatus("All");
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
                            <ClipboardList size={20} aria-hidden="true" />
                            <h2>Organization Leave Monitoring</h2>
                        </div>
                        <p className="leave-subtitle">
                            Read-only monitoring view of employee leave requests across all departments.
                        </p>
                    </div>
                    <span className="admin-leave-readonly-note">
                        <Lock size={13} aria-hidden="true" />
                        Read-only oversight
                    </span>
                </div>

                {/* Filters */}
                <div className="admin-leave-filters admin-leave-filters-monitoring">
                    <div className="admin-leave-field">
                        <label htmlFor="admin-monitor-search">
                            Search Employee
                        </label>
                        <div className="admin-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="admin-monitor-search"
                                type="text"
                                placeholder="Name or Employee ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-monitor-dept">Department</label>
                        <select
                            id="admin-monitor-dept"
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
                        <label htmlFor="admin-monitor-type">Leave Type</label>
                        <select
                            id="admin-monitor-type"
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
                        <label htmlFor="admin-monitor-status">Status</label>
                        <select
                            id="admin-monitor-status"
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
                        <label htmlFor="admin-monitor-from">From Date</label>
                        <input
                            id="admin-monitor-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-monitor-to">To Date</label>
                        <input
                            id="admin-monitor-to"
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

                {/* Table */}
                {paginatedRequests.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title="No matching leave requests"
                        description={
                            invalidDateRange
                                ? "Adjust the date range so To Date is on or after From Date."
                                : "Try changing or resetting your search and filter criteria."
                        }
                    />
                ) : (
                    <>
                        <div className="admin-leave-table-scroll">
                            <table className="leave-table">
                                <thead>
                                    <tr>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                        <th>Department</th>
                                        <th>Leave Type</th>
                                        <th>Start Date</th>
                                        <th>End Date</th>
                                        <th>Total Days</th>
                                        <th>Status</th>
                                        <th>Reviewed By</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedRequests.map((request) => (
                                        <tr key={request.id}>
                                            <td>
                                                <span className="admin-leave-mono">
                                                    {request.employeeId}
                                                </span>
                                            </td>
                                            <td className="admin-leave-emp-name">
                                                {request.employee}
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
                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-leave-view-btn"
                                                    onClick={() =>
                                                        setSelectedRequest(
                                                            request
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={14}
                                                        aria-hidden="true"
                                                    />
                                                    View Details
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
                                    filteredRequests.length
                                )}{" "}
                                of {filteredRequests.length} records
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

            {/* Read-only View Details Modal */}
            <Modal
                isOpen={Boolean(selectedRequest)}
                onClose={() => setSelectedRequest(null)}
                title={
                    selectedRequest
                        ? `Leave Request ${selectedRequest.id}`
                        : "Leave Request Details"
                }
                subtitle="Read-only leave request record"
                footer={
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedRequest(null)}
                    >
                        Close
                    </Button>
                }
            >
                {selectedRequest && (
                    <div className="admin-leave-modal-body">
                        <div className="admin-leave-detail-grid">
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Request ID
                                </span>
                                <span className="admin-leave-detail-value admin-leave-mono">
                                    {selectedRequest.id}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Status
                                </span>
                                <span className="admin-leave-detail-value">
                                    <span
                                        className={`leave-status ${selectedRequest.status.toLowerCase()}`}
                                    >
                                        {selectedRequest.status}
                                    </span>
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Employee
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.employee} (
                                    {selectedRequest.employeeId})
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Department
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.department}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Leave Type
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.leaveType} (
                                    {selectedRequest.leaveTypeId})
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Total Days
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.days}{" "}
                                    {Number(selectedRequest.days) === 1
                                        ? "day"
                                        : "days"}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Start Date
                                </span>
                                <span className="admin-leave-detail-value">
                                    {formatDisplayDate(
                                        selectedRequest.startDate
                                    )}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    End Date
                                </span>
                                <span className="admin-leave-detail-value">
                                    {formatDisplayDate(selectedRequest.endDate)}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Applied On
                                </span>
                                <span className="admin-leave-detail-value">
                                    {formatDateTime(selectedRequest.appliedDate)}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Reviewed By
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.reviewedBy
                                        ? `${selectedRequest.reviewedBy} (${selectedRequest.reviewerRole})`
                                        : "Awaiting review"}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Action Date
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.actionDate
                                        ? formatDateTime(
                                              selectedRequest.actionDate
                                          )
                                        : "—"}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item admin-leave-detail-item-full">
                                <span className="admin-leave-detail-label">
                                    Reason
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.reason || "—"}
                                </span>
                            </div>

                            <div className="admin-leave-detail-item admin-leave-detail-item-full">
                                <span className="admin-leave-detail-label">
                                    Reviewer Remarks
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedRequest.remarks || "No remarks recorded."}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
