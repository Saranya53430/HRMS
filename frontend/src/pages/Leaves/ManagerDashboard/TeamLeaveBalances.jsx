import { useState, useMemo } from "react";
import {
    Wallet,
    Search,
    RotateCcw,
    Eye,
    AlertTriangle,
    Lock
} from "lucide-react";

import { Modal, EmptyState, Button } from "../../../components/common";

import { getTeamMemberIds } from "./managerMockData";

export function TeamLeaveBalances({ state }) {
    const currentYear = new Date().getFullYear();

    const availableYears = useMemo(() => {
        const set = new Set(state.balances.map((b) => Number(b.leave_year)));
        return Array.from(set).sort((a, b) => b - a);
    }, [state.balances]);

    const [search, setSearch] = useState("");
    const [leaveTypeId, setLeaveTypeId] = useState("All");
    const [selectedYear, setSelectedYear] = useState(
        availableYears.includes(currentYear)
            ? String(currentYear)
            : String(availableYears[0] || currentYear)
    );
    const [selectedBalance, setSelectedBalance] = useState(null);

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

    const filteredBalances = useMemo(() => {
        const query = search.trim().toLowerCase();

        return state.balances
            .filter((balance) => {
                if (!teamIds.has(balance.employee_id)) return false;
                if (
                    selectedYear !== "All" &&
                    String(balance.leave_year) !== String(selectedYear)
                ) {
                    return false;
                }
                if (
                    leaveTypeId !== "All" &&
                    String(balance.leave_type_id) !== String(leaveTypeId)
                ) {
                    return false;
                }
                const emp = employeeMap[balance.employee_id];
                const matchesSearch =
                    !query ||
                    balance.employee_id.toLowerCase().includes(query) ||
                    (emp?.employee_name || "").toLowerCase().includes(query);

                return matchesSearch;
            })
            .sort((a, b) => a.employee_id.localeCompare(b.employee_id));
    }, [state.balances, teamIds, selectedYear, leaveTypeId, search, employeeMap]);

    const resetFilters = () => {
        setSearch("");
        setLeaveTypeId("All");
        setSelectedYear(String(currentYear));
    };

    const getBarColor = (remaining, allocated) => {
        const pct = allocated > 0 ? (remaining / allocated) * 100 : 0;
        if (remaining <= 2 || pct <= 20) return "red";
        if (remaining <= 4 || pct <= 40) return "amber";
        return "green";
    };

    return (
        <div className="manager-leave-section">
            <div className="leave-card">
                <div className="manager-leave-card-header">
                    <div>
                        <div className="manager-leave-heading-icon">
                            <Wallet size={20} aria-hidden="true" />
                            <h2>Team Leave Balances</h2>
                        </div>
                        <p className="leave-subtitle">
                            Read-only balance view for your direct reports. Remaining leave is calculated dynamically as Allocated − Used.
                        </p>
                    </div>
                    <span className="manager-leave-link-btn" style={{ cursor: "default" }}>
                        <Lock size={13} aria-hidden="true" />
                        Read-only
                    </span>
                </div>

                {/* Filters */}
                <div className="manager-leave-filters manager-leave-filters-balances">
                    <div className="manager-leave-field">
                        <label htmlFor="mgr-bal-search">
                            Search Employee
                        </label>
                        <div className="manager-leave-search-wrap">
                            <Search size={16} aria-hidden="true" />
                            <input
                                id="mgr-bal-search"
                                type="text"
                                placeholder="Name or Employee ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="manager-leave-field">
                        <label htmlFor="mgr-bal-type">Leave Category</label>
                        <select
                            id="mgr-bal-type"
                            value={leaveTypeId}
                            onChange={(e) => setLeaveTypeId(e.target.value)}
                        >
                            <option value="All">All Categories</option>
                            {state.leaveTypes
                                .filter((type) => type.is_paid)
                                .map((type) => (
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
                        <label htmlFor="mgr-bal-year">Leave Year</label>
                        <select
                            id="mgr-bal-year"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                        >
                            <option value="All">All Years</option>
                            {availableYears.map((yr) => (
                                <option key={yr} value={yr}>
                                    {yr}
                                </option>
                            ))}
                        </select>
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

                {filteredBalances.length === 0 ? (
                    <EmptyState
                        icon={Wallet}
                        title="No matching balance records"
                        description="Adjust or reset your filters to view team leave balances."
                    />
                ) : (
                    <div className="manager-leave-table-scroll">
                        <table className="leave-table">
                            <thead>
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Employee Name</th>
                                    <th>Department</th>
                                    <th>Leave Type</th>
                                    <th>Annual Allocation</th>
                                    <th>Used Leave</th>
                                    <th>Remaining Leave</th>
                                    <th>Progress</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBalances.map((balance) => {
                                    const emp =
                                        employeeMap[balance.employee_id];
                                    const type =
                                        leaveTypeMap[balance.leave_type_id];
                                    const allocated = Number(
                                        balance.allocated_days
                                    );
                                    const used = Number(balance.used_days);
                                    const remaining = allocated - used;
                                    const pct =
                                        allocated > 0
                                            ? Math.max(
                                                  0,
                                                  Math.min(
                                                      100,
                                                      Math.round(
                                                          (remaining /
                                                              allocated) *
                                                              100
                                                      )
                                                  )
                                              )
                                            : 0;
                                    const isLow = remaining <= 3;

                                    return (
                                        <tr key={balance.balance_id}>
                                            <td>
                                                <span className="manager-leave-mono">
                                                    {balance.employee_id}
                                                </span>
                                            </td>
                                            <td className="manager-leave-emp-name">
                                                {emp?.employee_name ||
                                                    balance.employee_id}
                                            </td>
                                            <td>{emp?.department || "—"}</td>
                                            <td>
                                                {type?.leave_type_name || "—"}
                                            </td>
                                            <td>{allocated}</td>
                                            <td>{used}</td>
                                            <td>
                                                <strong>{remaining}</strong>
                                                {isLow && (
                                                    <span className="manager-leave-low-balance">
                                                        <AlertTriangle
                                                            size={11}
                                                            aria-hidden="true"
                                                        />
                                                        Low
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ minWidth: "130px" }}>
                                                <div
                                                    className="manager-leave-progress-track"
                                                    role="progressbar"
                                                    aria-label="Remaining leave percentage"
                                                    aria-valuenow={pct}
                                                    aria-valuemin={0}
                                                    aria-valuemax={100}
                                                >
                                                    <div
                                                        className={`manager-leave-progress-fill ${getBarColor(
                                                            remaining,
                                                            allocated
                                                        )}`}
                                                        style={{
                                                            width: `${pct}%`
                                                        }}
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-view"
                                                    onClick={() =>
                                                        setSelectedBalance(
                                                            balance
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={13}
                                                        aria-hidden="true"
                                                    />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Balance Detail Modal */}
            <Modal
                isOpen={Boolean(selectedBalance)}
                onClose={() => setSelectedBalance(null)}
                title="Leave Balance Details"
                subtitle="Read-only employee leave balance breakdown"
                footer={
                    <Button
                        variant="secondary"
                        onClick={() => setSelectedBalance(null)}
                    >
                        Close
                    </Button>
                }
            >
                {selectedBalance && (() => {
                    const emp = employeeMap[selectedBalance.employee_id];
                    const type = leaveTypeMap[selectedBalance.leave_type_id];
                    const allocated = Number(selectedBalance.allocated_days);
                    const used = Number(selectedBalance.used_days);
                    const remaining = allocated - used;

                    return (
                        <div className="manager-leave-modal-body">
                            <div className="manager-leave-detail-grid">
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Employee ID
                                    </span>
                                    <span className="manager-leave-detail-value manager-leave-mono">
                                        {selectedBalance.employee_id}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Employee Name
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {emp?.employee_name}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Department
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {emp?.department}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Leave Category
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {type?.leave_type_name}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Leave Year
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {selectedBalance.leave_year}
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Annual Allocation
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {allocated} days
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Used Leave
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        {used} days
                                    </span>
                                </div>
                                <div className="manager-leave-detail-item">
                                    <span className="manager-leave-detail-label">
                                        Remaining Leave
                                    </span>
                                    <span className="manager-leave-detail-value">
                                        <strong>{remaining} days</strong>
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
