import {
    Users,
    Clock,
    CalendarCheck,
    CheckCircle2,
    ClipboardList,
    Activity,
    CalendarDays,
    CalendarOff,
    Eye,
    Check,
    X,
    ArrowRight
} from "lucide-react";

import { EmptyState } from "../../../components/common";

import {
    getTodayISO,
    formatDisplayDate,
    formatDateRange,
    formatDurationLabel,
    getTeamMemberIds,
    computeManagerSummary
} from "./managerMockData";

export function ManagerOverview({
    state,
    onNavigateTab,
    onInspectRequest,
    onApproveRequest,
    onRejectRequest
}) {
    const todayISO = getTodayISO();
    const summary = computeManagerSummary(state, todayISO);
    const teamIds = getTeamMemberIds(state.employees, state.currentManagerId);

    const employeeMap = Object.fromEntries(
        state.employees.map((emp) => [emp.employee_id, emp])
    );
    const leaveTypeMap = Object.fromEntries(
        state.leaveTypes.map((type) => [type.leave_type_id, type])
    );

    const pendingRequests = state.requests
        .filter(
            (req) =>
                req.status === "Pending" &&
                req.assigned_reviewer_id === state.currentManagerId &&
                teamIds.has(req.employee_id) &&
                req.employee_id !== state.currentManagerId
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date));

    const upcomingTeamLeave = state.requests
        .filter(
            (req) =>
                teamIds.has(req.employee_id) &&
                req.status === "Approved" &&
                req.end_date >= todayISO
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date))
        .slice(0, 5);

    const upcomingHolidays = state.holidays
        .filter((holiday) => holiday.holiday_date >= todayISO)
        .sort((a, b) => a.holiday_date.localeCompare(b.holiday_date))
        .slice(0, 5);

    const summaryCards = [
        {
            title: "Total Team Members",
            value: summary.totalTeamMembers,
            icon: Users,
            iconClass: "hr-icon blue"
        },
        {
            title: "Pending Requests",
            value: summary.pendingRequests,
            icon: Clock,
            iconClass: "hr-icon orange"
        },
        {
            title: "On Leave Today",
            value: summary.onLeaveToday,
            icon: CalendarCheck,
            iconClass: "hr-icon purple"
        },
        {
            title: "Approved This Month",
            value: summary.approvedThisMonth,
            icon: CheckCircle2,
            iconClass: "hr-icon green"
        }
    ];

    const onLeavePercent =
        summary.totalTeamMembers > 0
            ? Math.round((summary.onLeaveToday / summary.totalTeamMembers) * 100)
            : 0;

    const upcomingPercent =
        summary.totalTeamMembers > 0
            ? Math.min(
                  100,
                  Math.round(
                      (summary.upcomingApprovedCount /
                          summary.totalTeamMembers) *
                          100
                  )
              )
            : 0;

    return (
        <div className="manager-leave-section">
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

            {/* Section A — Pending Leave Requests */}
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <ClipboardList size={20} aria-hidden="true" />
                            <h2>Pending Leave Requests</h2>
                        </div>
                        <p className="leave-subtitle">
                            Team leave applications awaiting your review and decision.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="manager-leave-link-btn"
                        onClick={() => onNavigateTab("Leave Requests")}
                    >
                        View All
                        <ArrowRight size={14} aria-hidden="true" />
                    </button>
                </div>

                {pendingRequests.length === 0 ? (
                    <EmptyState
                        icon={CheckCircle2}
                        title="No pending requests"
                        description="All leave requests assigned to you have been reviewed."
                    />
                ) : (
                    <div className="manager-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Employee Name</th>
                                    <th>Leave Type</th>
                                    <th>Duration</th>
                                    <th>Days</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.slice(0, 5).map((req) => {
                                    const emp = employeeMap[req.employee_id];
                                    const type = leaveTypeMap[req.leave_type_id];
                                    return (
                                        <tr key={req.request_id}>
                                            <td>
                                                <div className="manager-leave-emp-cell">
                                                    <span className="manager-leave-emp-name">
                                                        {emp?.employee_name ||
                                                            req.employee_id}
                                                    </span>
                                                    <span className="manager-leave-emp-sub">
                                                        {formatDateRange(
                                                            req.start_date,
                                                            req.end_date
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                {type?.leave_type_name || "—"}
                                            </td>
                                            <td>{formatDurationLabel(req)}</td>
                                            <td>{req.total_days}</td>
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
                                                            onInspectRequest(req)
                                                        }
                                                    >
                                                        <Eye
                                                            size={13}
                                                            aria-hidden="true"
                                                        />
                                                        View Details
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-approve"
                                                        onClick={() =>
                                                            onApproveRequest(req)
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
                                                            onRejectRequest(req)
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
                )}
            </div>

            {/* Section B — Team Availability */}
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <Activity size={20} aria-hidden="true" />
                            <h2>Team Availability</h2>
                        </div>
                        <p className="leave-subtitle">
                            Live availability overview for {formatDisplayDate(todayISO)}.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="manager-leave-link-btn"
                        onClick={() => onNavigateTab("Team Calendar")}
                    >
                        Open Calendar
                        <ArrowRight size={14} aria-hidden="true" />
                    </button>
                </div>

                <div className="manager-leave-avail-grid">
                    <div className="manager-leave-avail-stat">
                        <span>Available Employees</span>
                        <strong>{summary.availableEmployees}</strong>
                    </div>
                    <div className="manager-leave-avail-stat">
                        <span>Employees on Leave</span>
                        <strong>{summary.onLeaveToday}</strong>
                    </div>
                    <div className="manager-leave-avail-stat">
                        <span>Upcoming Approved Leave</span>
                        <strong>{summary.upcomingApprovedCount}</strong>
                    </div>
                </div>

                <div className="manager-leave-progress-list">
                    <div className="manager-leave-progress-item">
                        <div className="manager-leave-progress-meta">
                            <span className="manager-leave-progress-label">
                                Overall Team Availability
                            </span>
                            <span className="manager-leave-progress-value">
                                {summary.availableEmployees} /{" "}
                                {summary.totalTeamMembers} (
                                {summary.availabilityPercent}%)
                            </span>
                        </div>
                        <div
                            className="manager-leave-progress-track"
                            role="progressbar"
                            aria-label="Overall team availability"
                            aria-valuenow={summary.availabilityPercent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div
                                className="manager-leave-progress-fill green"
                                style={{
                                    width: `${summary.availabilityPercent}%`
                                }}
                            />
                        </div>
                    </div>

                    <div className="manager-leave-progress-item">
                        <div className="manager-leave-progress-meta">
                            <span className="manager-leave-progress-label">
                                On Leave Today
                            </span>
                            <span className="manager-leave-progress-value">
                                {summary.onLeaveToday} employees (
                                {onLeavePercent}%)
                            </span>
                        </div>
                        <div className="manager-leave-progress-track">
                            <div
                                className="manager-leave-progress-fill amber"
                                style={{ width: `${onLeavePercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="manager-leave-progress-item">
                        <div className="manager-leave-progress-meta">
                            <span className="manager-leave-progress-label">
                                Upcoming Approved Leave Load
                            </span>
                            <span className="manager-leave-progress-value">
                                {summary.upcomingApprovedCount} scheduled
                            </span>
                        </div>
                        <div className="manager-leave-progress-track">
                            <div
                                className="manager-leave-progress-fill indigo"
                                style={{ width: `${upcomingPercent}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row — Upcoming Team Leave & Holidays */}
            <div className="manager-leave-grid-2">
                <div className="leave-card manager-leave-card">
                    <div className="manager-leave-card-header">
                        <div>
                            <div className="manager-leave-heading-icon">
                                <CalendarOff size={20} aria-hidden="true" />
                                <h2>Upcoming Team Leave</h2>
                            </div>
                            <p className="leave-subtitle">
                                Approved absences for your direct reports.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="manager-leave-link-btn"
                            onClick={() => onNavigateTab("Team Calendar")}
                        >
                            View All
                            <ArrowRight size={14} aria-hidden="true" />
                        </button>
                    </div>

                    {upcomingTeamLeave.length === 0 ? (
                        <EmptyState
                            icon={CalendarCheck}
                            title="No upcoming team leave"
                            description="Approved future leaves for your team will appear here."
                        />
                    ) : (
                        <div className="manager-leave-list">
                            {upcomingTeamLeave.map((req) => {
                                const emp = employeeMap[req.employee_id];
                                const type = leaveTypeMap[req.leave_type_id];
                                return (
                                    <div
                                        className="manager-leave-list-item"
                                        key={req.request_id}
                                    >
                                        <div>
                                            <div className="manager-leave-emp-name">
                                                {emp?.employee_name ||
                                                    req.employee_id}
                                            </div>
                                            <div className="manager-leave-list-meta">
                                                {type?.leave_type_name} ·{" "}
                                                {formatDateRange(
                                                    req.start_date,
                                                    req.end_date
                                                )}
                                            </div>
                                        </div>
                                        <span className="leave-status approved">
                                            {req.total_days}{" "}
                                            {req.total_days === 1
                                                ? "day"
                                                : "days"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="leave-card manager-leave-card">
                    <div className="manager-leave-card-header">
                        <div>
                            <div className="manager-leave-heading-icon">
                                <CalendarDays size={20} aria-hidden="true" />
                                <h2>Upcoming Company Holidays</h2>
                            </div>
                            <p className="leave-subtitle">
                                Excluded automatically from working-day counts.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="manager-leave-link-btn"
                            onClick={() => onNavigateTab("Team Calendar")}
                        >
                            View All
                            <ArrowRight size={14} aria-hidden="true" />
                        </button>
                    </div>

                    {upcomingHolidays.length === 0 ? (
                        <EmptyState
                            icon={CalendarDays}
                            title="No upcoming holidays"
                            description="Configured company holidays will appear here."
                        />
                    ) : (
                        <div className="holiday-list">
                            {upcomingHolidays.map((holiday) => {
                                const [y, m, d] = holiday.holiday_date
                                    .split("-")
                                    .map(Number);
                                const date = new Date(y, m - 1, d);
                                return (
                                    <div
                                        className="holiday-item"
                                        key={holiday.holiday_id}
                                    >
                                        <div className="holiday-date">
                                            <span className="holiday-month">
                                                {date.toLocaleDateString(
                                                    "en-IN",
                                                    { month: "short" }
                                                )}
                                            </span>
                                            <span className="holiday-day">
                                                {date.getDate()}
                                            </span>
                                        </div>
                                        <div className="holiday-details">
                                            <h3>{holiday.holiday_name}</h3>
                                            <p>{holiday.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
