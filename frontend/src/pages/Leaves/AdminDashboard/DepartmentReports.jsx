import { useState, useMemo } from "react";
import {
    Building2,
    Search,
    RotateCcw,
    Eye,
    AlertCircle,
    BarChart3
} from "lucide-react";

import { Modal, EmptyState, Button } from "../../../components/common";

import {
    getTodayISO,
    parseLeaveDate,
    formatDisplayDate,
    computeDepartmentStats
} from "./adminMockData";

export function DepartmentReports({
    departments = [],
    employees = [],
    requests = []
}) {
    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState(null);

    const todayISO = getTodayISO();
    const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

    const dateFilteredRequests = useMemo(() => {
        if (invalidDateRange) return [];

        return requests.filter((request) => {
            const reqStart = parseLeaveDate(request.startDate);
            const reqEnd = parseLeaveDate(request.endDate);
            const matchesFrom = !fromDate || (reqEnd && reqEnd >= fromDate);
            const matchesTo = !toDate || (reqStart && reqStart <= toDate);
            return matchesFrom && matchesTo;
        });
    }, [requests, fromDate, toDate, invalidDateRange]);

    const departmentStats = useMemo(() => {
        const stats = computeDepartmentStats(
            departments,
            employees,
            dateFilteredRequests,
            todayISO
        );

        const query = search.trim().toLowerCase();
        if (!query) return stats;

        return stats.filter(
            (dept) =>
                dept.name.toLowerCase().includes(query) ||
                dept.head.toLowerCase().includes(query)
        );
    }, [departments, employees, dateFilteredRequests, todayISO, search]);

    const maxApprovedDays = Math.max(
        1,
        ...departmentStats.map((dept) => dept.totalApprovedDays)
    );

    const selectedDeptRecords = useMemo(() => {
        if (!selectedDepartment) return [];
        return dateFilteredRequests.filter(
            (request) => request.department === selectedDepartment.name
        );
    }, [selectedDepartment, dateFilteredRequests]);

    const resetFilters = () => {
        setSearch("");
        setFromDate("");
        setToDate("");
    };

    return (
        <div className="admin-leave-section">
            {/* Filter & Analytics Header */}
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <Building2 size={20} aria-hidden="true" />
                            <h2>Department Leave Analytics</h2>
                        </div>
                        <p className="leave-subtitle">
                            Compare leave volume, active absences and approval counts by department.
                        </p>
                    </div>
                </div>

                <div className="admin-leave-filters admin-leave-filters-dept">
                    <div className="admin-leave-field">
                        <label htmlFor="admin-dept-search">
                            Search Department
                        </label>
                        <div className="admin-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="admin-dept-search"
                                type="text"
                                placeholder="Department name or head..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-dept-from">From Date</label>
                        <input
                            id="admin-dept-from"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="admin-leave-field">
                        <label htmlFor="admin-dept-to">To Date</label>
                        <input
                            id="admin-dept-to"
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

                {departmentStats.length === 0 ? (
                    <EmptyState
                        icon={Building2}
                        title="No departments matched"
                        description="Adjust your department search or reset the filters."
                    />
                ) : (
                    <div className="admin-leave-dept-grid">
                        {departmentStats.map((dept) => {
                            const utilizationPct = Math.round(
                                (dept.totalApprovedDays / maxApprovedDays) * 100
                            );

                            return (
                                <div
                                    className="admin-leave-dept-card"
                                    key={dept.id}
                                >
                                    <div className="admin-leave-dept-card-top">
                                        <div>
                                            <h3>{dept.name}</h3>
                                            <p className="admin-leave-dept-head">
                                                Head: {dept.head}
                                            </p>
                                        </div>
                                        <span className="admin-leave-dept-days">
                                            {dept.totalApprovedDays} days
                                        </span>
                                    </div>

                                    <div className="admin-leave-dept-metrics">
                                        <div className="admin-leave-dept-metric">
                                            <span>Employees</span>
                                            <strong>{dept.totalEmployees}</strong>
                                        </div>
                                        <div className="admin-leave-dept-metric">
                                            <span>On Leave</span>
                                            <strong>{dept.onLeaveToday}</strong>
                                        </div>
                                        <div className="admin-leave-dept-metric">
                                            <span>Pending</span>
                                            <strong>{dept.pendingRequests}</strong>
                                        </div>
                                    </div>

                                    <div className="admin-leave-progress-item">
                                        <div className="admin-leave-progress-meta">
                                            <span className="admin-leave-progress-value">
                                                Approved: {dept.approvedRequests}{" "}
                                                · Rejected:{" "}
                                                {dept.rejectedRequests}
                                            </span>
                                            <span className="admin-leave-progress-value">
                                                {dept.requestSharePercent}% share
                                            </span>
                                        </div>
                                        <div className="admin-leave-progress-track">
                                            <div
                                                className={`admin-leave-progress-fill ${dept.color}`}
                                                style={{
                                                    width: `${utilizationPct}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="admin-leave-dept-card-footer">
                                        <span className="admin-leave-progress-value">
                                            {dept.totalRequests} total requests
                                        </span>
                                        <button
                                            type="button"
                                            className="admin-leave-view-btn"
                                            onClick={() =>
                                                setSelectedDepartment(dept)
                                            }
                                        >
                                            <Eye size={14} aria-hidden="true" />
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Department Comparison Table */}
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <BarChart3 size={20} aria-hidden="true" />
                            <h2>Department Comparison Summary</h2>
                        </div>
                        <p className="leave-subtitle">
                            Side-by-side breakdown derived from the same leave request records.
                        </p>
                    </div>
                </div>

                {departmentStats.length === 0 ? (
                    <EmptyState
                        icon={BarChart3}
                        title="No comparison data available"
                        description="Reset filters to view all departments."
                    />
                ) : (
                    <div className="admin-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Total Employees</th>
                                    <th>On Leave Today</th>
                                    <th>Approved</th>
                                    <th>Pending</th>
                                    <th>Rejected</th>
                                    <th>Approved Leave Days</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departmentStats.map((dept) => (
                                    <tr key={dept.id}>
                                        <td className="admin-leave-emp-name">
                                            {dept.name}
                                        </td>
                                        <td>{dept.totalEmployees}</td>
                                        <td>{dept.onLeaveToday}</td>
                                        <td>{dept.approvedRequests}</td>
                                        <td>{dept.pendingRequests}</td>
                                        <td>{dept.rejectedRequests}</td>
                                        <td>{dept.totalApprovedDays}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="admin-leave-view-btn"
                                                onClick={() =>
                                                    setSelectedDepartment(dept)
                                                }
                                            >
                                                <Eye
                                                    size={14}
                                                    aria-hidden="true"
                                                />
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Department Details Modal */}
            <Modal
                isOpen={Boolean(selectedDepartment)}
                onClose={() => setSelectedDepartment(null)}
                title={
                    selectedDepartment
                        ? `${selectedDepartment.name} — Leave Records`
                        : "Department Details"
                }
                subtitle={
                    selectedDepartment
                        ? `Department Head: ${selectedDepartment.head} · ${selectedDepartment.totalEmployees} employees`
                        : undefined
                }
                footer={
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedDepartment(null)}
                    >
                        Close
                    </Button>
                }
            >
                {selectedDepartment && (
                    <div className="admin-leave-modal-body">
                        <div className="admin-leave-detail-grid" style={{ marginBottom: "18px" }}>
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    On Leave Today
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedDepartment.onLeaveToday}
                                </span>
                            </div>
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Approved Leave Days
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedDepartment.totalApprovedDays} days
                                </span>
                            </div>
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Approved / Pending
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedDepartment.approvedRequests} /{" "}
                                    {selectedDepartment.pendingRequests}
                                </span>
                            </div>
                            <div className="admin-leave-detail-item">
                                <span className="admin-leave-detail-label">
                                    Rejected / Cancelled
                                </span>
                                <span className="admin-leave-detail-value">
                                    {selectedDepartment.rejectedRequests} /{" "}
                                    {selectedDepartment.cancelledRequests}
                                </span>
                            </div>
                        </div>

                        {selectedDeptRecords.length === 0 ? (
                            <EmptyState
                                icon={Building2}
                                title="No leave records in this range"
                                description="No employee leave requests match the selected date filter for this department."
                            />
                        ) : (
                            <div className="admin-leave-table-scroll">
                                <table className="leave-table">
                                    <thead>
                                        <tr>
                                            <th>Employee</th>
                                            <th>Type</th>
                                            <th>Dates</th>
                                            <th>Days</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedDeptRecords.map((record) => (
                                            <tr key={record.id}>
                                                <td>
                                                    <div className="admin-leave-emp-cell">
                                                        <span className="admin-leave-emp-name">
                                                            {record.employee}
                                                        </span>
                                                        <span className="admin-leave-emp-id">
                                                            {record.employeeId}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>{record.leaveType}</td>
                                                <td>
                                                    {formatDisplayDate(
                                                        record.startDate
                                                    )}{" "}
                                                    –{" "}
                                                    {formatDisplayDate(
                                                        record.endDate
                                                    )}
                                                </td>
                                                <td>{record.days}</td>
                                                <td>
                                                    <span
                                                        className={`leave-status ${record.status.toLowerCase()}`}
                                                    >
                                                        {record.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}
