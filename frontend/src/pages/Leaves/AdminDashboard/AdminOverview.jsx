import {
    Users,
    CalendarCheck,
    Clock,
    CheckCircle2,
    Building2,
    Layers,
    Activity,
    CalendarOff
} from "lucide-react";

import { EmptyState } from "../../../components/common";

import {
    getTodayISO,
    formatDisplayDate,
    formatDateTime,
    calculateExpectedReturnDate,
    isOnLeaveOnDate,
    computeAdminSummary,
    computeDepartmentStats,
    computeLeaveTypeStats
} from "./adminMockData";

export function AdminOverview({
    employees = [],
    departments = [],
    leaveTypes = [],
    requests = []
}) {
    const todayISO = getTodayISO();

    const summary = computeAdminSummary(employees, requests, todayISO);
    const departmentStats = computeDepartmentStats(
        departments,
        employees,
        requests,
        todayISO
    );
    const leaveTypeStats = computeLeaveTypeStats(leaveTypes, requests);

    const summaryCards = [
        {
            title: "Total Employees",
            value: summary.totalEmployees,
            icon: Users,
            iconClass: "hr-icon blue"
        },
        {
            title: "On Leave Today",
            value: summary.onLeaveToday,
            icon: CalendarCheck,
            iconClass: "hr-icon orange"
        },
        {
            title: "Pending Requests",
            value: summary.pendingRequests,
            icon: Clock,
            iconClass: "hr-icon purple"
        },
        {
            title: "Approved This Month",
            value: summary.approvedThisMonth,
            icon: CheckCircle2,
            iconClass: "hr-icon green"
        }
    ];

    const recentActivities = [...requests]
        .sort((a, b) => {
            const dateA = new Date(a.actionDate || a.appliedDate || 0).getTime();
            const dateB = new Date(b.actionDate || b.appliedDate || 0).getTime();
            return dateB - dateA;
        })
        .slice(0, 6);

    const employeesOnLeaveToday = requests.filter((request) =>
        isOnLeaveOnDate(request, todayISO)
    );

    const formatDuration = (days) =>
        `${days} ${Number(days) === 1 ? "day" : "days"}`;

    return (
        <div className="admin-leave-section">
            {/* Summary Cards */}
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

            {/* Distribution Cards */}
            <div className="admin-leave-grid-2">
                {/* Department-wise Leave Distribution */}
                <div className="leave-card admin-leave-card">
                    <div className="admin-leave-card-header">
                        <div>
                            <div className="admin-leave-card-heading-icon">
                                <Building2 size={20} aria-hidden="true" />
                                <h2>Department-wise Leave Distribution</h2>
                            </div>
                            <p className="leave-subtitle">
                                Share of total leave requests across departments.
                            </p>
                        </div>
                    </div>

                    {departmentStats.length === 0 ? (
                        <EmptyState
                            icon={Building2}
                            title="No department records"
                            description="Department-wise leave distribution will appear once data is available."
                        />
                    ) : (
                        <div className="admin-leave-progress-list">
                            {departmentStats.map((dept) => (
                                <div
                                    className="admin-leave-progress-item"
                                    key={dept.id}
                                >
                                    <div className="admin-leave-progress-meta">
                                        <span className="admin-leave-progress-label">
                                            {dept.name}
                                        </span>
                                        <span className="admin-leave-progress-value">
                                            {dept.totalEmployees} employees ·{" "}
                                            {dept.totalRequests} requests (
                                            {dept.requestSharePercent}%)
                                        </span>
                                    </div>
                                    <div
                                        className="admin-leave-progress-track"
                                        role="progressbar"
                                        aria-label={`${dept.name} leave share`}
                                        aria-valuenow={dept.requestSharePercent}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    >
                                        <div
                                            className={`admin-leave-progress-fill ${dept.color}`}
                                            style={{
                                                width: `${dept.requestSharePercent}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Leave Type Distribution */}
                <div className="leave-card admin-leave-card">
                    <div className="admin-leave-card-header">
                        <div>
                            <div className="admin-leave-card-heading-icon">
                                <Layers size={20} aria-hidden="true" />
                                <h2>Leave Type Distribution</h2>
                            </div>
                            <p className="leave-subtitle">
                                Breakdown of organization requests by leave category.
                            </p>
                        </div>
                    </div>

                    {leaveTypeStats.length === 0 ? (
                        <EmptyState
                            icon={Layers}
                            title="No leave type data"
                            description="Leave type distribution will appear once leave records exist."
                        />
                    ) : (
                        <div className="admin-leave-progress-list">
                            {leaveTypeStats.map((type) => (
                                <div
                                    className="admin-leave-progress-item"
                                    key={type.id}
                                >
                                    <div className="admin-leave-progress-meta">
                                        <span className="admin-leave-progress-label">
                                            {type.name}
                                        </span>
                                        <span className="admin-leave-progress-value">
                                            {type.requestCount}{" "}
                                            {type.requestCount === 1
                                                ? "request"
                                                : "requests"}{" "}
                                            · {type.totalDays} days (
                                            {type.percentage}%)
                                        </span>
                                    </div>
                                    <div
                                        className="admin-leave-progress-track"
                                        role="progressbar"
                                        aria-label={`${type.name} request share`}
                                        aria-valuenow={type.percentage}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                    >
                                        <div
                                            className={`admin-leave-progress-fill ${type.color}`}
                                            style={{
                                                width: `${type.percentage}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Leave Activities */}
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <Activity size={20} aria-hidden="true" />
                            <h2>Recent Leave Activities</h2>
                        </div>
                        <p className="leave-subtitle">
                            Latest leave submissions, approvals, rejections and cancellations.
                        </p>
                    </div>
                </div>

                {recentActivities.length === 0 ? (
                    <EmptyState
                        icon={Activity}
                        title="No recent leave activities"
                        description="Recent leave actions across departments will appear here."
                    />
                ) : (
                    <div className="admin-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Employee Name</th>
                                    <th>Department</th>
                                    <th>Leave Type</th>
                                    <th>Duration</th>
                                    <th>Status</th>
                                    <th>Action Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentActivities.map((request) => (
                                    <tr key={request.id}>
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
                                        <td>{formatDuration(request.days)}</td>
                                        <td>
                                            <span
                                                className={`leave-status ${request.status.toLowerCase()}`}
                                            >
                                                {request.status}
                                            </span>
                                        </td>
                                        <td>
                                            {formatDateTime(
                                                request.actionDate ||
                                                    request.appliedDate
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Employees on Leave Today */}
            <div className="leave-card">
                <div className="admin-leave-card-header">
                    <div>
                        <div className="admin-leave-card-heading-icon">
                            <CalendarOff size={20} aria-hidden="true" />
                            <h2>Employees on Leave Today</h2>
                        </div>
                        <p className="leave-subtitle">
                            Approved absences active on {formatDisplayDate(todayISO)}.
                        </p>
                    </div>
                </div>

                {employeesOnLeaveToday.length === 0 ? (
                    <EmptyState
                        icon={CalendarCheck}
                        title="All employees are available today"
                        description="No approved leave requests overlap with today's date."
                    />
                ) : (
                    <div className="admin-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Employee Name</th>
                                    <th>Department</th>
                                    <th>Leave Type</th>
                                    <th>Start Date</th>
                                    <th>Expected Return Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employeesOnLeaveToday.map((request) => (
                                    <tr key={request.id}>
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
                                            {formatDisplayDate(request.startDate)}
                                        </td>
                                        <td>
                                            {calculateExpectedReturnDate(
                                                request.endDate
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
