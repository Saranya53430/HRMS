export function LeaveApprovals({ requests = [], onDecision }) {

    const pending = requests.filter(
        (request) => request.status === "Pending"
    );

    const handleApprove = (request) => {

        const confirmed = window.confirm(
            "Approve leave for " + request.employee + "?"
        );

        if (confirmed) {
            onDecision(request.id, "Approved", "");
        }
    };

    const handleReject = (request) => {

        const remarks = window.prompt(
            "Enter the reason for rejection"
        );

        if (remarks === null) return;

        if (!remarks.trim()) {
            alert("Rejection reason is required.");
            return;
        }

        onDecision(request.id, "Rejected", remarks.trim());
    };

    return (
        <div className="leave-card hr-approvals">

            <h2>Pending Leave Approvals</h2>

            <p className="leave-subtitle">
                Review employee leave applications.
            </p>

            <div className="leave-table-wrapper">

                <table className="leave-table">

                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Department</th>
                            <th>Leave Type</th>
                            <th>Duration</th>
                            <th>Days</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {pending.map((request) => (

                            <tr key={request.id}>

                                <td>{request.employee}</td>

                                <td>{request.department}</td>

                                <td>{request.leaveType}</td>

                                <td>
                                    {request.startDate === request.endDate
                                        ? request.startDate
                                        : `${request.startDate} - ${request.endDate}`}
                                </td>

                                <td>{request.days}</td>

                                <td>{request.reason}</td>

                                <td>
                                    <span className="leave-status pending">
                                        Pending
                                    </span>
                                </td>

                                <td>

                                    <div className="hr-actions">

                                        <button
                                            type="button"
                                            className="hr-approve-btn"
                                            onClick={() =>
                                                handleApprove(request)
                                            }
                                        >
                                            Approve
                                        </button>

                                        <button
                                            type="button"
                                            className="hr-reject-btn"
                                            onClick={() =>
                                                handleReject(request)
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>

                                </td>

                            </tr>
                        ))}

                        {pending.length === 0 && (
                            <tr>
                                <td colSpan={8} className="hr-empty">
                                    No pending leave requests.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}