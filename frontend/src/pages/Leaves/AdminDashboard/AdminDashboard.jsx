import { useState } from "react";

import {
    LayoutDashboard,
    ClipboardList,
    Building2,
    History,
    FileText
} from "lucide-react";

import { PageHeader } from "../../../components/common";

import {
    adminDepartments,
    adminEmployees,
    adminLeaveTypes,
    adminLeaveRequests,
    adminAuditLogs
} from "./adminMockData";

import { AdminOverview } from "./AdminOverview";
import { LeaveMonitoring } from "./LeaveMonitoring";
import { DepartmentReports } from "./DepartmentReports";
import { AuditLogs } from "./AuditLogs";
import { AdminReports } from "./AdminReports";

import "../leaves.css";
import "./admin.css";

const TABS = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Leave Monitoring", icon: ClipboardList },
    { name: "Departments", icon: Building2 },
    { name: "Audit Logs", icon: History },
    { name: "Reports", icon: FileText }
];

export function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("Overview");

    return (
        <div className="leave-dashboard">
            {/* Page Header */}
            <PageHeader
                title="Leave Management"
                description="Monitor organization-wide leave activities, departmental trends, approval records and leave reports."
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Leave Management" }
                ]}
                actions={
                    <span className="leave-role">Administrator</span>
                }
            />

            {/* Navigation Tabs */}
            <div className="hr-tabs" role="tablist" aria-label="Admin Leave Management tabs">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.name;

                    return (
                        <button
                            key={tab.name}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`hr-tab ${isActive ? "hr-tab-active" : ""}`}
                            onClick={() => setActiveTab(tab.name)}
                        >
                            <Icon size={18} aria-hidden="true" />
                            {tab.name}
                        </button>
                    );
                })}
            </div>

            {/* Active Tab Content */}
            {activeTab === "Overview" && (
                <AdminOverview
                    employees={adminEmployees}
                    departments={adminDepartments}
                    leaveTypes={adminLeaveTypes}
                    requests={adminLeaveRequests}
                />
            )}

            {activeTab === "Leave Monitoring" && (
                <LeaveMonitoring
                    requests={adminLeaveRequests}
                    departments={adminDepartments}
                    leaveTypes={adminLeaveTypes}
                />
            )}

            {activeTab === "Departments" && (
                <DepartmentReports
                    departments={adminDepartments}
                    employees={adminEmployees}
                    requests={adminLeaveRequests}
                />
            )}

            {activeTab === "Audit Logs" && (
                <AuditLogs logs={adminAuditLogs} />
            )}

            {activeTab === "Reports" && (
                <AdminReports
                    requests={adminLeaveRequests}
                    departments={adminDepartments}
                    leaveTypes={adminLeaveTypes}
                />
            )}
        </div>
    );
}
