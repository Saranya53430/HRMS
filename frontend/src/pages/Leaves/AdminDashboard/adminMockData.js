import { leaveTypes as hrLeaveTypes } from "../HRDashboard/hrMockData";
import { holidays as baseHolidays } from "../leaveMockData";

// ====================================
// DATE & FORMATTING HELPERS
// ====================================

function pad2(value) {
    return String(value).padStart(2, "0");
}

export function toLocalISODate(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayISO() {
    return toLocalISODate(new Date());
}

export function offsetISODate(daysOffset) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + daysOffset);
    return toLocalISODate(date);
}

export function offsetISODateTime(daysOffset, hours = 10, minutes = 0) {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

export function parseLeaveDate(value) {
    if (!value) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return value;
    }

    const months = {
        Jan: "01", Feb: "02", Mar: "03",
        Apr: "04", May: "05", Jun: "06",
        Jul: "07", Aug: "08", Sep: "09",
        Oct: "10", Nov: "11", Dec: "12"
    };

    const [day, month, year] = String(value).trim().split(/\s+/);

    if (!day || !months[month] || !year) {
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? "" : toLocalISODate(parsed);
    }

    return `${year}-${months[month]}-${day.padStart(2, "0")}`;
}

export function formatDisplayDate(value) {
    const iso = parseLeaveDate(value);
    if (!iso) return "-";

    const [year, month, day] = iso.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

export function formatDateTime(isoString) {
    if (!isoString) return "-";

    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

export function calculateExpectedReturnDate(endDateISO) {
    const iso = parseLeaveDate(endDateISO);
    if (!iso) return "-";

    const [year, month, day] = iso.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + 1);

    while (date.getDay() === 0 || date.getDay() === 6) {
        date.setDate(date.getDate() + 1);
    }

    return formatDisplayDate(toLocalISODate(date));
}

export function isOnLeaveOnDate(request, dateISO = getTodayISO()) {
    if (!request || request.status !== "Approved") return false;
    const start = parseLeaveDate(request.startDate);
    const end = parseLeaveDate(request.endDate);
    return Boolean(start && end && start <= dateISO && end >= dateISO);
}

export function isDateInCurrentMonth(value, referenceISO = getTodayISO()) {
    const iso = parseLeaveDate(value);
    if (!iso || !referenceISO) return false;
    return iso.slice(0, 7) === referenceISO.slice(0, 7);
}

// ====================================
// CSV EXPORT HELPER (Safe for Excel)
// ====================================

export function escapeCSVCell(value) {
    let text = String(value ?? "");

    // Guard against spreadsheet formula injection including leading whitespace
    if (/^[\s]*[=+\-@\t\r]/.test(text) && text.trim() !== "-") {
        text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

export function downloadCSVFile(filename, headers, rows) {
    const csvContent = [headers, ...rows]
        .map((row) => row.map(escapeCSVCell).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ====================================
// DEPARTMENTS
// ====================================

export const adminDepartments = [
    { id: "DEPT-01", name: "Engineering", head: "Karthik Subramanian", color: "indigo" },
    { id: "DEPT-02", name: "Finance", head: "Meera Krishnan", color: "emerald" },
    { id: "DEPT-03", name: "Marketing", head: "Divya Rajendran", color: "purple" },
    { id: "DEPT-04", name: "Human Resources", head: "Lakshmi Priya", color: "amber" },
    { id: "DEPT-05", name: "Sales", head: "Rohan Varma", color: "sky" },
    { id: "DEPT-06", name: "Design", head: "Sneha Iyer", color: "rose" }
];

// ====================================
// EMPLOYEES
// ====================================

export const adminEmployees = [
    { id: "EMP001", name: "Aswin Hrishikesh", departmentId: "DEPT-01", department: "Engineering", designation: "Software Engineer", email: "aswin@hrms.local" },
    { id: "EMP002", name: "Rahul Menon", departmentId: "DEPT-02", department: "Finance", designation: "Financial Analyst", email: "rahul.m@hrms.local" },
    { id: "EMP003", name: "Anjali Nair", departmentId: "DEPT-06", department: "Design", designation: "Product Designer", email: "anjali.n@hrms.local" },
    { id: "EMP004", name: "Arjun Kumar", departmentId: "DEPT-03", department: "Marketing", designation: "Marketing Specialist", email: "arjun.k@hrms.local" },
    { id: "EMP005", name: "Neha Thomas", departmentId: "DEPT-05", department: "Sales", designation: "Account Executive", email: "neha.t@hrms.local" },
    { id: "EMP006", name: "Vikram Pillai", departmentId: "DEPT-01", department: "Engineering", designation: "Senior Developer", email: "vikram.p@hrms.local" },
    { id: "EMP007", name: "Priya Mathew", departmentId: "DEPT-01", department: "Engineering", designation: "QA Engineer", email: "priya.m@hrms.local" },
    { id: "EMP008", name: "Siddharth Rao", departmentId: "DEPT-01", department: "Engineering", designation: "DevOps Engineer", email: "siddharth.r@hrms.local" },
    { id: "EMP009", name: "Deepak Joshi", departmentId: "DEPT-02", department: "Finance", designation: "Senior Accountant", email: "deepak.j@hrms.local" },
    { id: "EMP010", name: "Kavya Shetty", departmentId: "DEPT-02", department: "Finance", designation: "Payroll Specialist", email: "kavya.s@hrms.local" },
    { id: "EMP011", name: "Nikhil Das", departmentId: "DEPT-03", department: "Marketing", designation: "Content Strategist", email: "nikhil.d@hrms.local" },
    { id: "EMP012", name: "Riya George", departmentId: "DEPT-03", department: "Marketing", designation: "Brand Coordinator", email: "riya.g@hrms.local" },
    { id: "EMP013", name: "Lakshmi Priya", departmentId: "DEPT-04", department: "Human Resources", designation: "HR Lead", email: "lakshmi.p@hrms.local" },
    { id: "EMP014", name: "Manoj Varghese", departmentId: "DEPT-04", department: "Human Resources", designation: "Talent Acquisition", email: "manoj.v@hrms.local" },
    { id: "EMP015", name: "Rohan Varma", departmentId: "DEPT-05", department: "Sales", designation: "Sales Manager", email: "rohan.v@hrms.local" },
    { id: "EMP016", name: "Aishwarya S", departmentId: "DEPT-05", department: "Sales", designation: "Business Development", email: "aishwarya.s@hrms.local" },
    { id: "EMP017", name: "Sneha Iyer", departmentId: "DEPT-06", department: "Design", designation: "Design Lead", email: "sneha.i@hrms.local" },
    { id: "EMP018", name: "Kiran Babu", departmentId: "DEPT-06", department: "Design", designation: "UX Researcher", email: "kiran.b@hrms.local" }
];

// ====================================
// LEAVE TYPES (reused from HR mock data)
// ====================================

const LEAVE_TYPE_COLORS = {
    "Casual Leave": "indigo",
    "Sick Leave": "rose",
    "Earned Leave": "emerald",
    "Unpaid Leave": "amber"
};

export const adminLeaveTypes = hrLeaveTypes.map((type) => ({
    ...type,
    code: `LT${String(type.id).padStart(3, "0")}`,
    color: LEAVE_TYPE_COLORS[type.name] || "indigo"
}));

export const adminHolidays = baseHolidays;

// ====================================
// LEAVE REQUESTS (dates relative to today)
// ====================================

const EMPLOYEE_BY_ID = Object.fromEntries(
    adminEmployees.map((emp) => [emp.id, emp])
);

const LEAVE_TYPE_BY_NAME = Object.fromEntries(
    adminLeaveTypes.map((type) => [type.name, type])
);

function buildLeaveRequest({
    id,
    employeeId,
    leaveType,
    startOffset,
    endOffset,
    days,
    reason,
    status,
    appliedOffset,
    reviewedBy = null,
    reviewerRole = null,
    actionOffset = null,
    actionHour = 11,
    actionMinute = 15,
    remarks = ""
}) {
    const employee = EMPLOYEE_BY_ID[employeeId];
    const type = LEAVE_TYPE_BY_NAME[leaveType];

    return {
        id,
        employeeId: employee.id,
        employee: employee.name,
        departmentId: employee.departmentId,
        department: employee.department,
        leaveTypeId: type.code,
        leaveType: type.name,
        startDate: offsetISODate(startOffset),
        endDate: offsetISODate(endOffset),
        days,
        reason,
        status,
        appliedDate: offsetISODateTime(appliedOffset, 9, 30),
        reviewedBy,
        reviewerRole,
        actionDate: actionOffset !== null ? offsetISODateTime(actionOffset, actionHour, actionMinute) : null,
        remarks
    };
}

export const adminLeaveRequests = [
    // Approved & currently on leave today
    buildLeaveRequest({
        id: "LR-1001",
        employeeId: "EMP006",
        leaveType: "Earned Leave",
        startOffset: -1,
        endOffset: 2,
        days: 4,
        reason: "Annual family trip",
        status: "Approved",
        appliedOffset: -10,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -8,
        actionHour: 14,
        actionMinute: 20,
        remarks: "Handover completed with Engineering lead."
    }),
    buildLeaveRequest({
        id: "LR-1002",
        employeeId: "EMP010",
        leaveType: "Sick Leave",
        startOffset: 0,
        endOffset: 1,
        days: 2,
        reason: "Medical recovery",
        status: "Approved",
        appliedOffset: -1,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: 0,
        actionHour: 9,
        actionMinute: 10,
        remarks: "Medical note submitted."
    }),
    buildLeaveRequest({
        id: "LR-1003",
        employeeId: "EMP012",
        leaveType: "Casual Leave",
        startOffset: -1,
        endOffset: 0,
        days: 2,
        reason: "Personal family event",
        status: "Approved",
        appliedOffset: -6,
        reviewedBy: "Divya Rajendran",
        reviewerRole: "Manager",
        actionOffset: -5,
        actionHour: 16,
        actionMinute: 45,
        remarks: "Campaign deliverables covered."
    }),
    buildLeaveRequest({
        id: "LR-1004",
        employeeId: "EMP018",
        leaveType: "Unpaid Leave",
        startOffset: 0,
        endOffset: 0,
        days: 1,
        reason: "Urgent relocation task",
        status: "Approved",
        appliedOffset: -4,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -2,
        actionHour: 11,
        actionMinute: 5,
        remarks: "Approved under unpaid leave policy."
    }),

    // Approved earlier this month / recent
    buildLeaveRequest({
        id: "LR-1005",
        employeeId: "EMP001",
        leaveType: "Casual Leave",
        startOffset: -2,
        endOffset: -1,
        days: 2,
        reason: "Home maintenance",
        status: "Approved",
        appliedOffset: -12,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -9,
        actionHour: 10,
        actionMinute: 30,
        remarks: "Approved as per balance."
    }),
    buildLeaveRequest({
        id: "LR-1006",
        employeeId: "EMP009",
        leaveType: "Earned Leave",
        startOffset: -5,
        endOffset: -3,
        days: 3,
        reason: "Family vacation",
        status: "Approved",
        appliedOffset: -18,
        reviewedBy: "Meera Krishnan",
        reviewerRole: "Manager",
        actionOffset: -15,
        actionHour: 15,
        actionMinute: 0,
        remarks: "Month-end close rescheduled."
    }),
    buildLeaveRequest({
        id: "LR-1007",
        employeeId: "EMP014",
        leaveType: "Sick Leave",
        startOffset: -4,
        endOffset: -4,
        days: 1,
        reason: "Viral fever",
        status: "Approved",
        appliedOffset: -5,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -4,
        actionHour: 9,
        actionMinute: 40,
        remarks: "Rest advised for one day."
    }),
    buildLeaveRequest({
        id: "LR-1008",
        employeeId: "EMP015",
        leaveType: "Casual Leave",
        startOffset: 3,
        endOffset: 4,
        days: 2,
        reason: "Family wedding",
        status: "Approved",
        appliedOffset: -7,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -3,
        actionHour: 12,
        actionMinute: 15,
        remarks: "Client calls reassigned."
    }),
    buildLeaveRequest({
        id: "LR-1009",
        employeeId: "EMP007",
        leaveType: "Earned Leave",
        startOffset: -14,
        endOffset: -11,
        days: 4,
        reason: "Out-of-state travel",
        status: "Approved",
        appliedOffset: -25,
        reviewedBy: "Karthik Subramanian",
        reviewerRole: "Manager",
        actionOffset: -20,
        actionHour: 13,
        actionMinute: 50,
        remarks: "Regression testing finished early."
    }),
    buildLeaveRequest({
        id: "LR-1010",
        employeeId: "EMP017",
        leaveType: "Sick Leave",
        startOffset: -8,
        endOffset: -7,
        days: 2,
        reason: "Dental procedure",
        status: "Approved",
        appliedOffset: -10,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -9,
        actionHour: 10,
        actionMinute: 5,
        remarks: "Approved."
    }),

    // Pending requests
    buildLeaveRequest({
        id: "LR-1011",
        employeeId: "EMP001",
        leaveType: "Casual Leave",
        startOffset: 6,
        endOffset: 7,
        days: 2,
        reason: "Family function",
        status: "Pending",
        appliedOffset: -1
    }),
    buildLeaveRequest({
        id: "LR-1012",
        employeeId: "EMP002",
        leaveType: "Sick Leave",
        startOffset: 4,
        endOffset: 4,
        days: 1,
        reason: "Hospital check-up",
        status: "Pending",
        appliedOffset: -2
    }),
    buildLeaveRequest({
        id: "LR-1013",
        employeeId: "EMP003",
        leaveType: "Earned Leave",
        startOffset: 10,
        endOffset: 12,
        days: 3,
        reason: "Personal travel",
        status: "Pending",
        appliedOffset: -1
    }),
    buildLeaveRequest({
        id: "LR-1014",
        employeeId: "EMP004",
        leaveType: "Casual Leave",
        startOffset: 8,
        endOffset: 8,
        days: 1,
        reason: "Personal work",
        status: "Pending",
        appliedOffset: 0
    }),
    buildLeaveRequest({
        id: "LR-1015",
        employeeId: "EMP005",
        leaveType: "Unpaid Leave",
        startOffset: 14,
        endOffset: 15,
        days: 2,
        reason: "Extended family requirement",
        status: "Pending",
        appliedOffset: 0
    }),

    // Rejected requests
    buildLeaveRequest({
        id: "LR-1016",
        employeeId: "EMP008",
        leaveType: "Earned Leave",
        startOffset: -3,
        endOffset: -1,
        days: 3,
        reason: "Weekend trip",
        status: "Rejected",
        appliedOffset: -9,
        reviewedBy: "Karthik Subramanian",
        reviewerRole: "Manager",
        actionOffset: -7,
        actionHour: 17,
        actionMinute: 10,
        remarks: "Critical deployment window scheduled."
    }),
    buildLeaveRequest({
        id: "LR-1017",
        employeeId: "EMP011",
        leaveType: "Casual Leave",
        startOffset: -12,
        endOffset: -11,
        days: 2,
        reason: "Personal trip",
        status: "Rejected",
        appliedOffset: -15,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -13,
        actionHour: 14,
        actionMinute: 35,
        remarks: "Insufficient notice during product launch."
    }),
    buildLeaveRequest({
        id: "LR-1018",
        employeeId: "EMP016",
        leaveType: "Unpaid Leave",
        startOffset: -6,
        endOffset: -5,
        days: 2,
        reason: "Travel",
        status: "Rejected",
        appliedOffset: -10,
        reviewedBy: "Rohan Varma",
        reviewerRole: "Manager",
        actionOffset: -8,
        actionHour: 11,
        actionMinute: 50,
        remarks: "Quarterly sales review conflict."
    }),

    // Cancelled requests
    buildLeaveRequest({
        id: "LR-1019",
        employeeId: "EMP013",
        leaveType: "Casual Leave",
        startOffset: -16,
        endOffset: -16,
        days: 1,
        reason: "Personal errand",
        status: "Cancelled",
        appliedOffset: -20,
        reviewedBy: "Lakshmi Priya",
        reviewerRole: "HR",
        actionOffset: -17,
        actionHour: 10,
        actionMinute: 15,
        remarks: "Cancelled by employee before leave date."
    }),
    buildLeaveRequest({
        id: "LR-1020",
        employeeId: "EMP002",
        leaveType: "Earned Leave",
        startOffset: 2,
        endOffset: 3,
        days: 2,
        reason: "Short trip",
        status: "Cancelled",
        appliedOffset: -6,
        reviewedBy: "Rahul Menon",
        reviewerRole: "Employee",
        actionOffset: -2,
        actionHour: 16,
        actionMinute: 0,
        remarks: "Withdrawn due to changed travel plans."
    })
];

// ====================================
// LEAVE BALANCES
// ====================================

export const adminLeaveBalances = [
    { id: "LB-01", employeeId: "EMP001", employee: "Aswin Hrishikesh", department: "Engineering", leaveTypeId: "LT001", leaveType: "Casual Leave", allocated: 12, used: 4, remaining: 8 },
    { id: "LB-02", employeeId: "EMP001", employee: "Aswin Hrishikesh", department: "Engineering", leaveTypeId: "LT003", leaveType: "Earned Leave", allocated: 15, used: 3, remaining: 12 },
    { id: "LB-03", employeeId: "EMP002", employee: "Rahul Menon", department: "Finance", leaveTypeId: "LT002", leaveType: "Sick Leave", allocated: 10, used: 1, remaining: 9 },
    { id: "LB-04", employeeId: "EMP003", employee: "Anjali Nair", department: "Design", leaveTypeId: "LT003", leaveType: "Earned Leave", allocated: 15, used: 3, remaining: 12 },
    { id: "LB-05", employeeId: "EMP004", employee: "Arjun Kumar", department: "Marketing", leaveTypeId: "LT001", leaveType: "Casual Leave", allocated: 12, used: 6, remaining: 6 },
    { id: "LB-06", employeeId: "EMP005", employee: "Neha Thomas", department: "Sales", leaveTypeId: "LT002", leaveType: "Sick Leave", allocated: 10, used: 2, remaining: 8 },
    { id: "LB-07", employeeId: "EMP006", employee: "Vikram Pillai", department: "Engineering", leaveTypeId: "LT003", leaveType: "Earned Leave", allocated: 15, used: 7, remaining: 8 },
    { id: "LB-08", employeeId: "EMP009", employee: "Deepak Joshi", department: "Finance", leaveTypeId: "LT003", leaveType: "Earned Leave", allocated: 15, used: 5, remaining: 10 },
    { id: "LB-09", employeeId: "EMP010", employee: "Kavya Shetty", department: "Finance", leaveTypeId: "LT002", leaveType: "Sick Leave", allocated: 10, used: 3, remaining: 7 },
    { id: "LB-10", employeeId: "EMP012", employee: "Riya George", department: "Marketing", leaveTypeId: "LT001", leaveType: "Casual Leave", allocated: 12, used: 5, remaining: 7 }
];

// ====================================
// APPROVAL RECORDS (derived from leave requests)
// ====================================

export const adminApprovalRecords = adminLeaveRequests
    .filter((request) => request.status === "Approved" || request.status === "Rejected")
    .map((request) => ({
        id: `APR-${request.id.replace("LR-", "")}`,
        requestId: request.id,
        employeeId: request.employeeId,
        employee: request.employee,
        department: request.department,
        leaveType: request.leaveType,
        decision: request.status,
        reviewedBy: request.reviewedBy,
        reviewerRole: request.reviewerRole,
        actionDate: request.actionDate,
        remarks: request.remarks
    }));

// ====================================
// AUDIT LOGS (read-only frontend mock records)
// ====================================

export const AUDIT_ACTION_TYPES = [
    "Leave Request Submitted",
    "Leave Approved",
    "Leave Rejected",
    "Leave Cancelled",
    "Leave Allocation Updated",
    "Leave Type Created",
    "Leave Type Updated",
    "Holiday Added",
    "Holiday Updated",
    "Holiday Deleted"
];

export const adminAuditLogs = [
    {
        id: "AUD-2016",
        actionDateTime: offsetISODateTime(0, 9, 30),
        performedBy: "Neha Thomas",
        userRole: "Employee",
        employeeId: "EMP005",
        employee: "Neha Thomas",
        actionType: "Leave Request Submitted",
        previousStatus: "-",
        newStatus: "Pending",
        remarks: "Submitted Unpaid Leave request LR-1015 for 2 days."
    },
    {
        id: "AUD-2015",
        actionDateTime: offsetISODateTime(0, 9, 10),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "EMP010",
        employee: "Kavya Shetty",
        actionType: "Leave Approved",
        previousStatus: "Pending",
        newStatus: "Approved",
        remarks: "Medical note submitted for Sick Leave LR-1002."
    },
    {
        id: "AUD-2014",
        actionDateTime: offsetISODateTime(-1, 16, 40),
        performedBy: "Arjun Kumar",
        userRole: "Employee",
        employeeId: "EMP004",
        employee: "Arjun Kumar",
        actionType: "Leave Request Submitted",
        previousStatus: "-",
        newStatus: "Pending",
        remarks: "Submitted Casual Leave request LR-1014 for 1 day."
    },
    {
        id: "AUD-2013",
        actionDateTime: offsetISODateTime(-2, 16, 0),
        performedBy: "Rahul Menon",
        userRole: "Employee",
        employeeId: "EMP002",
        employee: "Rahul Menon",
        actionType: "Leave Cancelled",
        previousStatus: "Pending",
        newStatus: "Cancelled",
        remarks: "Withdrawn Earned Leave LR-1020 due to changed travel plans."
    },
    {
        id: "AUD-2012",
        actionDateTime: offsetISODateTime(-2, 11, 5),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "EMP018",
        employee: "Kiran Babu",
        actionType: "Leave Approved",
        previousStatus: "Pending",
        newStatus: "Approved",
        remarks: "Approved LR-1004 under unpaid leave policy."
    },
    {
        id: "AUD-2011",
        actionDateTime: offsetISODateTime(-3, 12, 15),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "EMP015",
        employee: "Rohan Varma",
        actionType: "Leave Approved",
        previousStatus: "Pending",
        newStatus: "Approved",
        remarks: "Approved Casual Leave LR-1008; client calls reassigned."
    },
    {
        id: "AUD-2010",
        actionDateTime: offsetISODateTime(-4, 15, 20),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "EMP001",
        employee: "Aswin Hrishikesh",
        actionType: "Leave Allocation Updated",
        previousStatus: "10 days",
        newStatus: "12 days",
        remarks: "Annual Casual Leave balance updated for 2027 cycle."
    },
    {
        id: "AUD-2009",
        actionDateTime: offsetISODateTime(-5, 16, 45),
        performedBy: "Divya Rajendran",
        userRole: "Manager",
        employeeId: "EMP012",
        employee: "Riya George",
        actionType: "Leave Approved",
        previousStatus: "Pending",
        newStatus: "Approved",
        remarks: "Campaign deliverables covered for LR-1003."
    },
    {
        id: "AUD-2008",
        actionDateTime: offsetISODateTime(-6, 11, 30),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "-",
        employee: "All Employees",
        actionType: "Holiday Added",
        previousStatus: "-",
        newStatus: "Active",
        remarks: "Added Republic Day (26 Jan 2027) to company holiday calendar."
    },
    {
        id: "AUD-2007",
        actionDateTime: offsetISODateTime(-7, 17, 10),
        performedBy: "Karthik Subramanian",
        userRole: "Manager",
        employeeId: "EMP008",
        employee: "Siddharth Rao",
        actionType: "Leave Rejected",
        previousStatus: "Pending",
        newStatus: "Rejected",
        remarks: "Critical deployment window scheduled during LR-1016."
    },
    {
        id: "AUD-2006",
        actionDateTime: offsetISODateTime(-8, 11, 50),
        performedBy: "Rohan Varma",
        userRole: "Manager",
        employeeId: "EMP016",
        employee: "Aishwarya S",
        actionType: "Leave Rejected",
        previousStatus: "Pending",
        newStatus: "Rejected",
        remarks: "Quarterly sales review conflict for LR-1018."
    },
    {
        id: "AUD-2005",
        actionDateTime: offsetISODateTime(-9, 14, 15),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "-",
        employee: "All Employees",
        actionType: "Holiday Updated",
        previousStatus: "01 May 2027",
        newStatus: "01 May 2027 (Restricted -> Public)",
        remarks: "Updated Labour Day holiday classification."
    },
    {
        id: "AUD-2004",
        actionDateTime: offsetISODateTime(-11, 10, 40),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "-",
        employee: "All Employees",
        actionType: "Leave Type Updated",
        previousStatus: "12 days/yr",
        newStatus: "15 days/yr",
        remarks: "Revised Earned Leave annual entitlement policy."
    },
    {
        id: "AUD-2003",
        actionDateTime: offsetISODateTime(-13, 13, 5),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "-",
        employee: "All Employees",
        actionType: "Leave Type Created",
        previousStatus: "-",
        newStatus: "Active",
        remarks: "Created Unpaid Leave policy (LT004) without annual cap."
    },
    {
        id: "AUD-2002",
        actionDateTime: offsetISODateTime(-15, 16, 20),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "-",
        employee: "All Employees",
        actionType: "Holiday Deleted",
        previousStatus: "Active",
        newStatus: "Deleted",
        remarks: "Removed duplicate optional holiday entry."
    },
    {
        id: "AUD-2001",
        actionDateTime: offsetISODateTime(-17, 10, 15),
        performedBy: "Lakshmi Priya",
        userRole: "HR",
        employeeId: "EMP013",
        employee: "Lakshmi Priya",
        actionType: "Leave Cancelled",
        previousStatus: "Pending",
        newStatus: "Cancelled",
        remarks: "Cancelled LR-1019 by employee before leave date."
    }
];

// ====================================
// DYNAMIC STATISTICS CALCULATORS
// ====================================

export function computeAdminSummary(
    employees = adminEmployees,
    requests = adminLeaveRequests,
    todayISO = getTodayISO()
) {
    const onLeaveToday = requests.filter((request) =>
        isOnLeaveOnDate(request, todayISO)
    ).length;

    const pendingRequests = requests.filter(
        (request) => request.status === "Pending"
    ).length;

    const approvedThisMonth = requests.filter(
        (request) =>
            request.status === "Approved" &&
            (isDateInCurrentMonth(request.actionDate || request.startDate, todayISO) ||
                isDateInCurrentMonth(request.startDate, todayISO))
    ).length;

    return {
        totalEmployees: employees.length,
        onLeaveToday,
        pendingRequests,
        approvedThisMonth
    };
}

export function computeDepartmentStats(
    departments = adminDepartments,
    employees = adminEmployees,
    requests = adminLeaveRequests,
    todayISO = getTodayISO()
) {
    return departments.map((department) => {
        const deptEmployees = employees.filter(
            (emp) => emp.department === department.name
        );

        const deptRequests = requests.filter(
            (request) => request.department === department.name
        );

        const onLeaveToday = deptRequests.filter((request) =>
            isOnLeaveOnDate(request, todayISO)
        ).length;

        const approvedRequests = deptRequests.filter(
            (request) => request.status === "Approved"
        );

        const pendingRequests = deptRequests.filter(
            (request) => request.status === "Pending"
        ).length;

        const rejectedRequests = deptRequests.filter(
            (request) => request.status === "Rejected"
        ).length;

        const cancelledRequests = deptRequests.filter(
            (request) => request.status === "Cancelled"
        ).length;

        const totalApprovedDays = approvedRequests.reduce(
            (sum, request) => sum + Number(request.days || 0),
            0
        );

        const totalEmployees = deptEmployees.length;

        const onLeavePercent =
            totalEmployees > 0
                ? Math.round((onLeaveToday / totalEmployees) * 100)
                : 0;

        const requestSharePercent =
            requests.length > 0
                ? Math.round((deptRequests.length / requests.length) * 100)
                : 0;

        return {
            ...department,
            totalEmployees,
            totalRequests: deptRequests.length,
            onLeaveToday,
            approvedRequests: approvedRequests.length,
            pendingRequests,
            rejectedRequests,
            cancelledRequests,
            totalApprovedDays,
            onLeavePercent,
            requestSharePercent
        };
    });
}

export function computeLeaveTypeStats(
    leaveTypes = adminLeaveTypes,
    requests = adminLeaveRequests
) {
    const totalRequests = requests.length;

    return leaveTypes.map((type) => {
        const matching = requests.filter(
            (request) => request.leaveType === type.name
        );

        const totalDays = matching.reduce(
            (sum, request) => sum + Number(request.days || 0),
            0
        );

        const approvedCount = matching.filter(
            (request) => request.status === "Approved"
        ).length;

        const percentage =
            totalRequests > 0
                ? Math.round((matching.length / totalRequests) * 100)
                : 0;

        return {
            ...type,
            requestCount: matching.length,
            approvedCount,
            totalDays,
            percentage
        };
    });
}
