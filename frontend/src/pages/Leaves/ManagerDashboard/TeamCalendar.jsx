import { useState, useMemo } from "react";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CalendarOff
} from "lucide-react";

import { EmptyState } from "../../../components/common";

import {
    getTodayISO,
    toLocalISODate,
    isWeekendISO,
    formatDisplayDate,
    formatDateRange,
    formatDurationLabel,
    getTeamMembers,
    getTeamMemberIds
} from "./managerMockData";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function TeamCalendar({ state }) {
    const todayISO = getTodayISO();
    const todayDate = new Date();

    const [viewYear, setViewYear] = useState(todayDate.getFullYear());
    const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
    const [selectedEmployeeId, setSelectedEmployeeId] = useState("All");
    const [selectedDateISO, setSelectedDateISO] = useState(todayISO);

    const teamMembers = useMemo(
        () => getTeamMembers(state.employees, state.currentManagerId),
        [state.employees, state.currentManagerId]
    );

    const teamIds = useMemo(
        () => getTeamMemberIds(state.employees, state.currentManagerId),
        [state.employees, state.currentManagerId]
    );

    const employeeMap = useMemo(
        () =>
            Object.fromEntries(
                teamMembers.map((emp) => [emp.employee_id, emp])
            ),
        [teamMembers]
    );

    const leaveTypeMap = useMemo(
        () =>
            Object.fromEntries(
                state.leaveTypes.map((type) => [type.leave_type_id, type])
            ),
        [state.leaveTypes]
    );

    const visibleTeamRequests = useMemo(() => {
        return state.requests.filter((req) => {
            if (!teamIds.has(req.employee_id)) return false;
            if (req.status !== "Approved" && req.status !== "Pending") {
                return false;
            }
            if (
                selectedEmployeeId !== "All" &&
                req.employee_id !== selectedEmployeeId
            ) {
                return false;
            }
            return true;
        });
    }, [state.requests, teamIds, selectedEmployeeId]);

    const holidayMap = useMemo(() => {
        const map = {};
        for (const holiday of state.holidays) {
            if (!map[holiday.holiday_date]) {
                map[holiday.holiday_date] = [];
            }
            map[holiday.holiday_date].push(holiday);
        }
        return map;
    }, [state.holidays]);

    const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
        "en-GB",
        { month: "long", year: "numeric" }
    );

    // Build 42-cell calendar grid (6 weeks)
    const calendarCells = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const startDayOfWeek = firstDay.getDay();
        const gridStart = new Date(viewYear, viewMonth, 1 - startDayOfWeek);

        return Array.from({ length: 42 }, (_, idx) => {
            const date = new Date(
                gridStart.getFullYear(),
                gridStart.getMonth(),
                gridStart.getDate() + idx
            );
            const iso = toLocalISODate(date);
            const leaves = visibleTeamRequests.filter(
                (req) => req.start_date <= iso && req.end_date >= iso
            );

            return {
                iso,
                dayNumber: date.getDate(),
                isCurrentMonth: date.getMonth() === viewMonth,
                isToday: iso === todayISO,
                isWeekend: isWeekendISO(iso),
                holidays: holidayMap[iso] || [],
                leaves
            };
        });
    }, [viewYear, viewMonth, todayISO, holidayMap, visibleTeamRequests]);

    const selectedDateHolidays = holidayMap[selectedDateISO] || [];
    const selectedDateLeaves = visibleTeamRequests.filter(
        (req) =>
            req.start_date <= selectedDateISO && req.end_date >= selectedDateISO
    );

    const upcomingTeamLeave = visibleTeamRequests
        .filter((req) => req.end_date >= todayISO)
        .sort((a, b) => a.start_date.localeCompare(b.start_date));

    const handlePrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const handleGoToday = () => {
        const now = new Date();
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
        setSelectedDateISO(todayISO);
    };

    return (
        <div className="manager-leave-section">
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <CalendarDays size={20} aria-hidden="true" />
                            <h2>Team Leave Calendar</h2>
                        </div>
                        <p className="leave-subtitle">
                            Shared availability calendar for your direct reports. Sensitive medical reasons and documents are hidden.
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="manager-leave-cal-toolbar">
                    <div className="manager-leave-cal-nav">
                        <button
                            type="button"
                            className="manager-leave-btn manager-leave-btn-sm"
                            onClick={handlePrevMonth}
                            aria-label="Previous month"
                        >
                            <ChevronLeft size={16} aria-hidden="true" />
                            Prev
                        </button>
                        <h3 className="manager-leave-cal-title">
                            {monthLabel}
                        </h3>
                        <button
                            type="button"
                            className="manager-leave-btn manager-leave-btn-sm"
                            onClick={handleNextMonth}
                            aria-label="Next month"
                        >
                            Next
                            <ChevronRight size={16} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-view"
                            onClick={handleGoToday}
                        >
                            Today
                        </button>
                    </div>

                    <div
                        className="manager-leave-field"
                        style={{ minWidth: "220px" }}
                    >
                        <label htmlFor="mgr-cal-emp">Filter by Employee</label>
                        <select
                            id="mgr-cal-emp"
                            value={selectedEmployeeId}
                            onChange={(e) =>
                                setSelectedEmployeeId(e.target.value)
                            }
                        >
                            <option value="All">All Team Members</option>
                            {teamMembers.map((emp) => (
                                <option
                                    key={emp.employee_id}
                                    value={emp.employee_id}
                                >
                                    {emp.employee_name} ({emp.employee_id})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Legend */}
                <div className="manager-leave-cal-legend">
                    <span className="manager-leave-legend-item">
                        <span className="manager-leave-legend-dot approved" />
                        Approved Leave
                    </span>
                    <span className="manager-leave-legend-item">
                        <span className="manager-leave-legend-dot pending" />
                        Pending Leave
                    </span>
                    <span className="manager-leave-legend-item">
                        <span className="manager-leave-legend-dot holiday" />
                        Company Holiday
                    </span>
                    <span className="manager-leave-legend-item">
                        <span className="manager-leave-legend-dot weekend" />
                        Weekend
                    </span>
                </div>

                {/* Calendar Grid */}
                <div className="manager-leave-cal-scroll">
                    <div className="manager-leave-cal-grid" role="grid">
                        {WEEKDAYS.map((day) => (
                            <div
                                key={day}
                                className="manager-leave-cal-weekday"
                            >
                                {day}
                            </div>
                        ))}

                        {calendarCells.map((cell) => {
                            const classes = [
                                "manager-leave-cal-cell",
                                !cell.isCurrentMonth ? "outside" : "",
                                cell.isWeekend ? "weekend" : "",
                                cell.isToday ? "today" : "",
                                cell.iso === selectedDateISO ? "selected" : ""
                            ]
                                .filter(Boolean)
                                .join(" ");

                            const maxPills = 2;
                            const totalItems =
                                cell.holidays.length + cell.leaves.length;

                            return (
                                <button
                                    key={cell.iso}
                                    type="button"
                                    className={classes}
                                    onClick={() => setSelectedDateISO(cell.iso)}
                                    aria-label={`${formatDisplayDate(cell.iso)}, ${totalItems} events`}
                                >
                                    <span className="manager-leave-cal-day">
                                        {cell.dayNumber}
                                    </span>

                                    {cell.holidays.slice(0, 1).map((hol) => (
                                        <span
                                            key={hol.holiday_id}
                                            className="manager-leave-cal-pill holiday"
                                        >
                                            {hol.holiday_name}
                                        </span>
                                    ))}

                                    {cell.leaves
                                        .slice(
                                            0,
                                            Math.max(
                                                0,
                                                maxPills - cell.holidays.length
                                            )
                                        )
                                        .map((req) => {
                                            const emp =
                                                employeeMap[req.employee_id];
                                            const firstName = (
                                                emp?.employee_name ||
                                                req.employee_id
                                            ).split(" ")[0];
                                            const halfBadge =
                                                req.duration_type === "Half Day"
                                                    ? ` (${req.half_day_session})`
                                                    : "";
                                            return (
                                                <span
                                                    key={req.request_id}
                                                    className={`manager-leave-cal-pill ${req.status.toLowerCase()}`}
                                                >
                                                    {firstName}
                                                    {halfBadge}
                                                </span>
                                            );
                                        })}

                                    {totalItems > maxPills && (
                                        <span className="manager-leave-cal-more">
                                            +{totalItems - maxPills} more
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Selected Date Details */}
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <h2>
                            Schedule for {formatDisplayDate(selectedDateISO)}
                        </h2>
                        <p className="leave-subtitle">
                            Click any calendar date above to inspect team absences and company holidays.
                        </p>
                    </div>
                </div>

                {selectedDateHolidays.length === 0 &&
                selectedDateLeaves.length === 0 ? (
                    <EmptyState
                        icon={CalendarDays}
                        title="No leave or holidays on this date"
                        description={
                            isWeekendISO(selectedDateISO)
                                ? "This date falls on a weekend."
                                : "All filtered team members are scheduled to be available."
                        }
                    />
                ) : (
                    <div className="manager-leave-list">
                        {selectedDateHolidays.map((hol) => (
                            <div
                                className="manager-leave-list-item"
                                key={hol.holiday_id}
                            >
                                <div>
                                    <div className="manager-leave-emp-name">
                                        {hol.holiday_name}
                                    </div>
                                    <div className="manager-leave-list-meta">
                                        {hol.description}
                                    </div>
                                </div>
                                <span className="manager-leave-cal-pill holiday">
                                    Company Holiday
                                </span>
                            </div>
                        ))}

                        {selectedDateLeaves.map((req) => {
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
                                                req.employee_id}{" "}
                                            <span className="manager-leave-emp-sub">
                                                ({req.employee_id})
                                            </span>
                                        </div>
                                        <div className="manager-leave-list-meta">
                                            {emp?.department} ·{" "}
                                            {type?.leave_type_name} ·{" "}
                                            {formatDurationLabel(req)} ·{" "}
                                            {formatDateRange(
                                                req.start_date,
                                                req.end_date
                                            )}
                                        </div>
                                    </div>
                                    <span
                                        className={`leave-status ${req.status.toLowerCase()}`}
                                    >
                                        {req.status}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Upcoming Team Leave */}
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <CalendarOff size={20} aria-hidden="true" />
                            <h2>Upcoming Team Leave</h2>
                        </div>
                        <p className="leave-subtitle">
                            Approved and pending leave entries starting from or extending past today.
                        </p>
                    </div>
                </div>

                {upcomingTeamLeave.length === 0 ? (
                    <EmptyState
                        icon={CalendarOff}
                        title="No upcoming team leave"
                        description="No approved or pending leave matches the selected employee filter."
                    />
                ) : (
                    <div className="manager-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Leave Type</th>
                                    <th>Dates</th>
                                    <th>Duration</th>
                                    <th>Total Days</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {upcomingTeamLeave.map((req) => {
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
                                                        {req.employee_id}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{type?.leave_type_name}</td>
                                            <td>
                                                {formatDateRange(
                                                    req.start_date,
                                                    req.end_date
                                                )}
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
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
