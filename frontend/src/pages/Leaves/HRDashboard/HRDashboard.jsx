import { useState } from "react";

import { PageHeader } from "../../../components/common";

import {
    LayoutDashboard,
    ClipboardList,
    Users,
    Layers,
    CalendarDays,
    FileText,
    Clock,
    CalendarCheck
} from "lucide-react";

import {
    hrSummary,
    pendingLeaves,
    leaveAllocations,
    leaveTypes
} from "./hrMockData";

import { holidays as initialHolidays } from "../leaveMockData";

import { LeaveApprovals } from "./LeaveApprovals";
import { LeaveAllocations } from "./LeaveAllocations";
import { LeaveTypes } from "./LeaveTypes";
import { ManageHolidays } from "./ManageHolidays";
import { LeaveReports } from "./LeaveReports";
import { ApprovalHistory } from "./ApprovalHistory";

export function HRDashboard() {

    // Dashboard states

    const [activeTab, setActiveTab] = useState("Overview");

    const [leaveData, setLeaveData] = useState({
        requests: pendingLeaves,
        allocations: leaveAllocations,
        error: ""
    });

    const { requests, allocations, error } = leaveData;

    const [types, setTypes] = useState(leaveTypes);

    const [holidays, setHolidays] = useState(initialHolidays);

    // Clear error message

    const clearError = () => {
        setLeaveData((previous) => ({
            ...previous,
            error: ""
        }));
    };

    // Update employee leave allocation

    const handleAllocationUpdate = (id, newValue) => {

        const value = Number(newValue);

        setLeaveData((previous) => {

            const allocation = previous.allocations.find(
                (item) => item.id === id
            );

            if (
                !allocation ||
                newValue == null ||
                String(newValue).trim() === "" ||
                !Number.isFinite(value) ||
                value < 0 ||
                !Number.isInteger(value * 2)
            ) {
                return {
                    ...previous,
                    error: "Please enter a valid allocation."
                };
            }

            if (value < allocation.used) {
                return {
                    ...previous,
                    error: "Allocated leave cannot be less than used leave."
                };
            }

            return {
                ...previous,
                error: "",
                allocations: previous.allocations.map(
                    (item) =>
                        item.id === id
                            ? {
                                ...item,
                                allocated: value
                            }
                            : item
                )
            };
        });
    };

    // Calculate pending requests

    const pendingCount = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    // Approve or reject leave requests

    const handleDecision = (id, status, remarks = "") => {

        // Validate decision

        if (
            status !== "Approved" &&
            status !== "Rejected"
        ) {
            return;
        }

        const cleanRemarks = String(remarks ?? "").trim();

        // Rejection reason is mandatory

        if (status === "Rejected" && !cleanRemarks) {
            alert("Rejection reason is required.");
            return;
        }

        const actionDate = new Date().toISOString();

        setLeaveData((previous) => {

            const request = previous.requests.find(
                (item) => item.id === id
            );

            // Prevent duplicate decisions

            if (!request || request.status !== "Pending") {
                return previous;
            }

            let updatedAllocations = previous.allocations;

            // Handle approved leave

            if (status === "Approved") {

                // Find leave type

                const leaveType = types.find(
                    (type) => type.name === request.leaveType
                );

                if (!leaveType) {
                    return {
                        ...previous,
                        error: "Leave type could not be found."
                    };
                }

                // Validate leave duration

                const days = Number(request.days);

                if (
                    !Number.isFinite(days) ||
                    days <= 0 ||
                    !Number.isInteger(days * 2)
                ) {
                    return {
                        ...previous,
                        error: "Invalid leave duration."
                    };
                }

                // Deduct balance for paid leave

                if (leaveType.isPaid) {

                    const allocation =
                        previous.allocations.find(
                            (item) =>
                                item.employeeId ===
                                request.employeeId &&
                                item.leaveType ===
                                request.leaveType
                        );

                    // Check whether allocation exists

                    if (!allocation) {
                        return {
                            ...previous,
                            error: `No ${request.leaveType} allocation found for ${request.employee}.`
                        };
                    }

                    // Calculate remaining balance

                    const remaining =
                        Number(allocation.allocated) -
                        Number(allocation.used);

                    // Validate available balance

                    if (
                        !Number.isFinite(remaining) ||
                        days > remaining
                    ) {
                        return {
                            ...previous,
                            error: `Insufficient leave balance for ${request.employee}. Available balance: ${remaining} days.`
                        };
                    }

                    // Update used leave

                    updatedAllocations =
                        previous.allocations.map((item) =>
                            item.id === allocation.id
                                ? {
                                    ...item,
                                    used: Number(item.used) + days
                                }
                                : item
                        );
                }
            }

            // Update request status and approval history

            const updatedRequests = previous.requests.map(
                (item) =>
                    item.id === id
                        ? {
                            ...item,
                            status,
                            remarks: cleanRemarks,
                            actionDate
                        }
                        : item
            );

            return {
                requests: updatedRequests,
                allocations: updatedAllocations,
                error: ""
            };
        });
    };

    // Navigation tabs

    const tabs = [
        {
            name: "Overview",
            icon: LayoutDashboard
        },
        {
            name: "Leave Requests",
            icon: ClipboardList
        },
        {
            name: "Allocations",
            icon: Users
        },
        {
            name: "Leave Types",
            icon: Layers
        },
        {
            name: "Holidays",
            icon: CalendarDays
        },
        {
            name: "Reports",
            icon: FileText
        }
    ];

    // Summary cards

    const summaryCards = [
        {
            title: "Total Employees",
            value: hrSummary.totalEmployees,
            icon: Users,
            color: "blue"
        },
        {
            title: "Pending Requests",
            value: pendingCount,
            icon: Clock,
            color: "orange"
        },
        {
            title: "On Leave Today",
            value: hrSummary.onLeaveToday,
            icon: CalendarCheck,
            color: "green"
        },
        {
            title: "Leave Types",
            value: types.filter(
                (type) => type.isActive
            ).length,
            icon: Layers,
            color: "purple"
        }
    ];

    return (
        <div className="leave-dashboard">

            {/* Page Header */}

            <PageHeader
                title="Leave Management"
                description="Manage employee leave requests, approvals, allocations and company holidays."
                breadcrumbs={[
                    {
                        label: "Dashboard",
                        to: "/dashboard"
                    },
                    {
                        label: "Leave Management"
                    }
                ]}
                actions={
                    <span className="leave-role">
                        HR Administrator
                    </span>
                }
            />

            {/* Navigation Tabs */}

            <div className="hr-tabs">

                {tabs.map((tab) => {

                    const Icon = tab.icon;

                    return (
                        <button
                            key={tab.name}
                            type="button"
                            className={`hr-tab ${activeTab === tab.name
                                    ? "hr-tab-active"
                                    : ""
                                }`}
                            onClick={() => {
                                setActiveTab(tab.name);
                                clearError();
                            }}
                        >
                            <Icon size={18} />

                            {tab.name}

                        </button>
                    );
                })}

            </div>

            {/* Error Message */}

            {error && (
                <div
                    className="leave-error-message"
                    role="alert"
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={clearError}
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Overview Tab */}

            {activeTab === "Overview" && (
                <>

                    <div className="hr-summary-grid">

                        {summaryCards.map((card) => {

                            const Icon = card.icon;

                            return (
                                <div
                                    className="hr-summary-item"
                                    key={card.title}
                                >

                                    <div
                                        className={`hr-icon ${card.color}`}
                                    >
                                        <Icon size={23} />
                                    </div>

                                    <p>{card.title}</p>

                                    <h2>{card.value}</h2>

                                </div>
                            );
                        })}

                    </div>

                    {/* Pending Leave Approvals */}

                    <LeaveApprovals
                        requests={requests}
                        onDecision={handleDecision}
                    />

                </>
            )}

            {/* Leave Requests Tab */}

            {activeTab === "Leave Requests" && (
                <>

                    <LeaveApprovals
                        requests={requests}
                        onDecision={handleDecision}
                    />

                    <ApprovalHistory
                        requests={requests}
                    />

                </>
            )}

            {/* Leave Allocations Tab */}

            {activeTab === "Allocations" && (

                <LeaveAllocations
                    allocations={allocations}
                    onUpdate={handleAllocationUpdate}
                />

            )}

            {/* Leave Types Tab */}

            {activeTab === "Leave Types" && (

                <LeaveTypes
                    types={types}
                    setTypes={setTypes}
                />

            )}

            {/* Holidays Tab */}

            {activeTab === "Holidays" && (

                <ManageHolidays
                    holidays={holidays}
                    setHolidays={setHolidays}
                />

            )}

            {/* Reports Tab */}

            {activeTab === "Reports" && (

                <LeaveReports
                    requests={requests}
                />

            )}

        </div>
    );
}