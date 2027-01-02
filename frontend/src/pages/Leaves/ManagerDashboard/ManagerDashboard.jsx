import { useState, useReducer } from "react";
import {
    LayoutDashboard,
    ClipboardList,
    CalendarDays,
    Wallet,
    History,
    CheckCircle2,
    AlertCircle,
    AlertTriangle
} from "lucide-react";

import { PageHeader, Modal, Button } from "../../../components/common";

import {
    createInitialManagerState,
    managerLeaveReducer,
    getTeamMemberIds,
    getYearFromISO,
    findBalanceRecord,
    getOverlappingTeamRequests,
    getOverlappingSelfRequests,
    calculateWorkingDays,
    formatDisplayDate,
    formatDurationLabel
} from "./managerMockData";

import { ManagerOverview } from "./ManagerOverview";
import { TeamLeaveRequests } from "./TeamLeaveRequests";
import { TeamCalendar } from "./TeamCalendar";
import { TeamLeaveBalances } from "./TeamLeaveBalances";
import { ManagerApprovalHistory } from "./ManagerApprovalHistory";

import "../leaves.css";
import "./manager.css";

const TABS = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Leave Requests", icon: ClipboardList },
    { name: "Team Calendar", icon: CalendarDays },
    { name: "Team Balances", icon: Wallet },
    { name: "Approval History", icon: History }
];

export function ManagerDashboard() {
    const [activeTab, setActiveTab] = useState("Overview");
    const [state, dispatch] = useReducer(
        managerLeaveReducer,
        null,
        createInitialManagerState
    );

    // Shared modal state for View Details, Approve, and Reject across Overview & Requests tabs
    const [modalState, setModalState] = useState({
        mode: null, // 'view' | 'approve' | 'reject' | null
        request: null,
        remarks: "",
        localError: ""
    });

    const openModal = (request, mode) => {
        setModalState({
            mode,
            request,
            remarks: "",
            localError: ""
        });
    };

    const closeModal = () => {
        setModalState({
            mode: null,
            request: null,
            remarks: "",
            localError: ""
        });
    };

    const handleConfirmDecision = () => {
        if (!modalState.request) return;

        const decision =
            modalState.mode === "approve" ? "Approved" : "Rejected";
        const cleanRemarks = modalState.remarks.trim();

        if (decision === "Rejected" && !cleanRemarks) {
            setModalState((prev) => ({
                ...prev,
                localError: "A rejection reason is required."
            }));
            return;
        }

        dispatch({
            type: "PROCESS_DECISION",
            payload: {
                requestId: modalState.request.request_id,
                decision,
                remarks: cleanRemarks
            }
        });

        closeModal();
    };

    const activeRequest = modalState.request;
    const employeeMap = Object.fromEntries(
        state.employees.map((emp) => [emp.employee_id, emp])
    );
    const leaveTypeMap = Object.fromEntries(
        state.leaveTypes.map((type) => [type.leave_type_id, type])
    );
    const teamIds = getTeamMemberIds(state.employees, state.currentManagerId);

    const renderFeedbackIcon = (type) => {
        if (type === "success") return <CheckCircle2 size={18} aria-hidden="true" />;
        if (type === "warning") return <AlertTriangle size={18} aria-hidden="true" />;
        return <AlertCircle size={18} aria-hidden="true" />;
    };

    const renderModalContent = () => {
        if (!activeRequest) return null;

        const emp = employeeMap[activeRequest.employee_id];
        const type = leaveTypeMap[activeRequest.leave_type_id];
        const workingDays = calculateWorkingDays(
            activeRequest.start_date,
            activeRequest.end_date,
            activeRequest.duration_type,
            state.holidays
        );
        const leaveYear = getYearFromISO(activeRequest.start_date);
        const balance = type?.is_paid
            ? findBalanceRecord(
                  state.balances,
                  activeRequest.employee_id,
                  activeRequest.leave_type_id,
                  leaveYear
              )
            : null;

        const currentRemaining = balance
            ? Number(balance.allocated_days) - Number(balance.used_days)
            : null;
        const expectedRemaining =
            currentRemaining !== null ? currentRemaining - workingDays : null;

        const teamOverlaps = getOverlappingTeamRequests(
            state.requests,
            activeRequest,
            teamIds
        );
        const selfOverlaps = getOverlappingSelfRequests(
            state.requests,
            activeRequest
        );
        const missingDocument = Boolean(
            type?.requires_document && !activeRequest.attachment_path
        );

        return (
            <div className="manager-leave-modal-body">
                <div className="manager-leave-detail-grid">
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Employee ID
                        </span>
                        <span className="manager-leave-detail-value manager-leave-mono">
                            {activeRequest.employee_id}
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
                            {type?.leave_type_name}{" "}
                            {type?.is_paid ? "(Paid)" : "(Unpaid)"}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Start Date
                        </span>
                        <span className="manager-leave-detail-value">
                            {formatDisplayDate(activeRequest.start_date)}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            End Date
                        </span>
                        <span className="manager-leave-detail-value">
                            {formatDisplayDate(activeRequest.end_date)}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Duration Type
                        </span>
                        <span className="manager-leave-detail-value">
                            {formatDurationLabel(activeRequest)}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Total Working Days
                        </span>
                        <span className="manager-leave-detail-value">
                            {workingDays}{" "}
                            {workingDays === 1 ? "day" : "days"}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Current Leave Balance
                        </span>
                        <span className="manager-leave-detail-value">
                            {type?.is_paid
                                ? currentRemaining !== null
                                    ? `${currentRemaining} days (${leaveYear})`
                                    : "No allocation found"
                                : "Unpaid (no deduction)"}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item">
                        <span className="manager-leave-detail-label">
                            Expected Remaining Balance
                        </span>
                        <span className="manager-leave-detail-value">
                            {type?.is_paid
                                ? expectedRemaining !== null
                                    ? `${expectedRemaining} days`
                                    : "—"
                                : "N/A"}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item manager-leave-detail-full">
                        <span className="manager-leave-detail-label">
                            Reason
                        </span>
                        <span className="manager-leave-detail-value">
                            {activeRequest.reason}
                        </span>
                    </div>
                    <div className="manager-leave-detail-item manager-leave-detail-full">
                        <span className="manager-leave-detail-label">
                            Supporting Document
                        </span>
                        <span className="manager-leave-detail-value">
                            {activeRequest.attachment_path
                                ? activeRequest.attachment_path
                                : type?.requires_document
                                  ? "Required document not attached"
                                  : "Not required"}
                        </span>
                    </div>
                </div>

                {missingDocument && (
                    <div className="manager-leave-inline-error" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>
                            {type.leave_type_name} requires a supporting document
                            before this request can be approved.
                        </span>
                    </div>
                )}

                {selfOverlaps.length > 0 && (
                    <div className="manager-leave-inline-error" role="alert">
                        <AlertCircle size={16} aria-hidden="true" />
                        <span>
                            Overlaps with this employee&apos;s approved request{" "}
                            <strong>{selfOverlaps[0].request_id}</strong>.
                        </span>
                    </div>
                )}

                {type?.is_paid &&
                    expectedRemaining !== null &&
                    expectedRemaining < 0 && (
                        <div className="manager-leave-inline-error" role="alert">
                            <AlertCircle size={16} aria-hidden="true" />
                            <span>
                                Insufficient balance. Required {workingDays} days,
                                available {currentRemaining} days.
                            </span>
                        </div>
                    )}

                {teamOverlaps.length > 0 && (
                    <div className="manager-leave-inline-warning" role="status">
                        <AlertTriangle size={16} aria-hidden="true" />
                        <span>
                            <strong>Overlapping team leave:</strong>{" "}
                            {teamOverlaps
                                .map((req) => {
                                    const otherEmp =
                                        employeeMap[req.employee_id];
                                    return `${otherEmp?.employee_name || req.employee_id} (${formatDisplayDate(req.start_date)} – ${formatDisplayDate(req.end_date)})`;
                                })
                                .join(", ")}
                        </span>
                    </div>
                )}

                {(modalState.mode === "approve" ||
                    modalState.mode === "reject") && (
                    <div
                        className="manager-leave-field"
                        style={{ marginTop: "16px" }}
                    >
                        <label htmlFor="mgr-decision-remarks">
                            {modalState.mode === "reject"
                                ? "Rejection Reason (Required) *"
                                : "Approval Remarks (Optional)"}
                        </label>
                        <textarea
                            id="mgr-decision-remarks"
                            className="manager-leave-textarea"
                            rows={3}
                            placeholder={
                                modalState.mode === "reject"
                                    ? "Enter mandatory reason for rejecting this request..."
                                    : "Optional handover note or remarks..."
                            }
                            value={modalState.remarks}
                            onChange={(e) =>
                                setModalState((prev) => ({
                                    ...prev,
                                    remarks: e.target.value,
                                    localError: ""
                                }))
                            }
                        />
                        {modalState.localError && (
                            <p
                                className="manager-leave-inline-error"
                                role="alert"
                            >
                                <AlertCircle size={15} aria-hidden="true" />
                                <span>{modalState.localError}</span>
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const getModalTitle = () => {
        if (!activeRequest) return "";
        if (modalState.mode === "approve") {
            return `Confirm Approval — ${activeRequest.request_id}`;
        }
        if (modalState.mode === "reject") {
            return `Confirm Rejection — ${activeRequest.request_id}`;
        }
        return `Leave Request Details — ${activeRequest.request_id}`;
    };

    const getModalFooter = () => {
        if (modalState.mode === "view") {
            return (
                <>
                    <Button variant="secondary" onClick={closeModal}>
                        Close
                    </Button>
                    {activeRequest?.status === "Pending" && (
                        <>
                            <button
                                type="button"
                                className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-reject"
                                onClick={() =>
                                    setModalState((prev) => ({
                                        ...prev,
                                        mode: "reject",
                                        remarks: "",
                                        localError: ""
                                    }))
                                }
                            >
                                Reject
                            </button>
                            <button
                                type="button"
                                className="manager-leave-btn manager-leave-btn-sm manager-leave-btn-approve"
                                onClick={() =>
                                    setModalState((prev) => ({
                                        ...prev,
                                        mode: "approve",
                                        remarks: "",
                                        localError: ""
                                    }))
                                }
                            >
                                Approve
                            </button>
                        </>
                    )}
                </>
            );
        }

        return (
            <>
                <Button variant="secondary" onClick={closeModal}>
                    Cancel
                </Button>
                <button
                    type="button"
                    className={`manager-leave-btn manager-leave-btn-sm ${
                        modalState.mode === "approve"
                            ? "manager-leave-btn-approve"
                            : "manager-leave-btn-reject"
                    }`}
                    onClick={handleConfirmDecision}
                >
                    {modalState.mode === "approve"
                        ? "Confirm Approve"
                        : "Confirm Reject"}
                </button>
            </>
        );
    };

    return (
        <div className="leave-dashboard">
            {/* Page Header */}
            <PageHeader
                title="Leave Management"
                description="Review team leave requests, monitor employee availability and manage assigned leave approvals."
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Leave Management" }
                ]}
                actions={<span className="leave-role">Manager</span>}
            />

            {/* Navigation Tabs */}
            <div
                className="hr-tabs"
                role="tablist"
                aria-label="Manager Leave Management tabs"
            >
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

            {/* Feedback Banner */}
            {state.feedback && (
                <div
                    className={`manager-leave-alert ${state.feedback.type}`}
                    role={state.feedback.type === "error" ? "alert" : "status"}
                >
                    <div className="manager-leave-alert-content">
                        {renderFeedbackIcon(state.feedback.type)}
                        <span>{state.feedback.message}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => dispatch({ type: "CLEAR_FEEDBACK" })}
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Active Tab */}
            {activeTab === "Overview" && (
                <ManagerOverview
                    state={state}
                    onNavigateTab={setActiveTab}
                    onInspectRequest={(req) => openModal(req, "view")}
                    onApproveRequest={(req) => openModal(req, "approve")}
                    onRejectRequest={(req) => openModal(req, "reject")}
                />
            )}

            {activeTab === "Leave Requests" && (
                <TeamLeaveRequests
                    state={state}
                    onInspectRequest={(req) => openModal(req, "view")}
                    onApproveRequest={(req) => openModal(req, "approve")}
                    onRejectRequest={(req) => openModal(req, "reject")}
                />
            )}

            {activeTab === "Team Calendar" && <TeamCalendar state={state} />}

            {activeTab === "Team Balances" && (
                <TeamLeaveBalances state={state} />
            )}

            {activeTab === "Approval History" && (
                <ManagerApprovalHistory state={state} />
            )}

            {/* Shared View Details / Approve / Reject Modal */}
            <Modal
                isOpen={Boolean(modalState.mode && activeRequest)}
                onClose={closeModal}
                title={getModalTitle()}
                subtitle="Single-stage manager review workflow"
                footer={getModalFooter()}
            >
                {renderModalContent()}
            </Modal>
        </div>
    );
}
