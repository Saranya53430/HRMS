import { leaveTypes as hrLeaveTypes } from "../HRDashboard/hrMockData";
import { holidays as baseHolidays } from "../leaveMockData";

// ====================================
// DATE & WORKING-DAY HELPERS
// ====================================

function pad2(value) {
    return String(value).padStart(2, "0");
}

export function toLocalISODate(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseISODate(iso) {
    if (!iso || typeof iso !== "string") return null;
    const match = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const [, y, m, d] = match;
    return new Date(Number(y), Number(m) - 1, Number(d));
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

/**
 * Returns an ISO date offset by N working days (skipping Sat/Sun and holidays).
 * Guarantees mock leave requests never land solely on a weekend or holiday.
 */
export function offsetWorkingISODate(workingDaysOffset, holidays = []) {
    const holidaySet = new Set(holidays.map((h) => h.holiday_date));
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    if (workingDaysOffset === 0) {
        return toLocalISODate(date);
    }

    const step = workingDaysOffset > 0 ? 1 : -1;
    let remaining = Math.abs(workingDaysOffset);

    while (remaining > 0) {
        date.setDate(date.getDate() + step);
        const day = date.getDay();
        const iso = toLocalISODate(date);
        if (day !== 0 && day !== 6 && !holidaySet.has(iso)) {
            remaining -= 1;
        }
    }

    return toLocalISODate(date);
}

export function offsetISODateTime(daysOffset, hours = 10, minutes = 0) {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
}

export function getYearFromISO(iso) {
    if (!iso) return new Date().getFullYear();
    return Number(String(iso).slice(0, 4));
}

export function formatDisplayDate(iso) {
    const date = parseISODate(iso);
    if (!date) return "-";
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

export function formatDurationLabel(request) {
    if (!request) return "-";
    if (request.duration_type === "Half Day") {
        return `Half Day (${request.half_day_session || "AM"})`;
    }
    return "Full Day";
}

export function formatDateRange(startISO, endISO) {
    if (!startISO) return "-";
    if (!endISO || startISO === endISO) return formatDisplayDate(startISO);
    return `${formatDisplayDate(startISO)} – ${formatDisplayDate(endISO)}`;
}

export function isWeekendISO(iso) {
    const date = parseISODate(iso);
    if (!date) return false;
    const day = date.getDay();
    return day === 0 || day === 6;
}

export function isDateInCurrentMonth(isoString, referenceISO = getTodayISO()) {
    if (!isoString || !referenceISO) return false;
    const dateISO = String(isoString).slice(0, 10);
    return dateISO.slice(0, 7) === referenceISO.slice(0, 7);
}

/**
 * Calculates working days excluding weekends (Sat/Sun) and configured company holidays.
 * Half-day requests on a single working day count as 0.5 days.
 */
export function calculateWorkingDays(
    startISO,
    endISO,
    durationType = "Full Day",
    holidays = []
) {
    const start = parseISODate(startISO);
    const end = parseISODate(endISO);
    if (!start || !end || end < start) return 0;

    const holidaySet = new Set(holidays.map((h) => h.holiday_date));
    let count = 0;
    const current = new Date(start.getTime());

    while (current <= end) {
        const iso = toLocalISODate(current);
        const day = current.getDay();
        if (day !== 0 && day !== 6 && !holidaySet.has(iso)) {
            count += 1;
        }
        current.setDate(current.getDate() + 1);
    }

    if (durationType === "Half Day") {
        return count > 0 ? 0.5 : 0;
    }

    return count;
}

/**
 * Checks whether two leave requests conflict on date and session.
 */
export function doRequestsOverlap(reqA, reqB) {
    if (!reqA || !reqB) return false;
    if (reqA.end_date < reqB.start_date || reqA.start_date > reqB.end_date) {
        return false;
    }

    // Half-day requests on the same single date conflict only if sessions match or either is Full Day
    if (
        reqA.duration_type === "Half Day" &&
        reqB.duration_type === "Half Day" &&
        reqA.start_date === reqA.end_date &&
        reqB.start_date === reqB.end_date &&
        reqA.start_date === reqB.start_date
    ) {
        return reqA.half_day_session === reqB.half_day_session;
    }

    return true;
}

// ====================================
// DEMO MANAGER MAPPING
// ====================================
// Temporary mapping: the placeholder authentication hook (useAuthPlaceholder)
// only stores { name, email, role } without an employee_id. When the logged-in
// role is ROLES.MANAGER, we map that demo session to MOCK_CURRENT_MANAGER_ID
// ("EMP100"). Replace this once real authentication supplies employee_id.

export const MOCK_CURRENT_MANAGER_ID = "EMP100";

// ====================================
// SHARED MOCK EMPLOYEES (represents shared employees & departments tables)
// ====================================

export const mockEmployees = [
    // Current Manager
    {
        employee_id: "EMP100",
        employee_name: "Karthik Subramanian",
        department: "Engineering",
        designation: "Engineering Manager",
        email: "karthik.s@hrms.local",
        reporting_manager_id: null
    },
    // Another Manager (used to verify team filtering)
    {
        employee_id: "EMP200",
        employee_name: "Meera Krishnan",
        department: "Finance",
        designation: "Finance Manager",
        email: "meera.k@hrms.local",
        reporting_manager_id: null
    },

    // 10 Direct Reports under EMP100
    { employee_id: "EMP001", employee_name: "Aswin Hrishikesh", department: "Engineering", designation: "Software Engineer", email: "aswin@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP006", employee_name: "Vikram Pillai", department: "Engineering", designation: "Senior Developer", email: "vikram.p@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP007", employee_name: "Priya Mathew", department: "Engineering", designation: "QA Engineer", email: "priya.m@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP008", employee_name: "Siddharth Rao", department: "Engineering", designation: "DevOps Engineer", email: "siddharth.r@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP019", employee_name: "Akhil Menon", department: "Engineering", designation: "Frontend Developer", email: "akhil.m@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP020", employee_name: "Divya Nair", department: "Engineering", designation: "Backend Developer", email: "divya.n@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP021", employee_name: "Gautam Verma", department: "Engineering", designation: "Cloud Engineer", email: "gautam.v@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP022", employee_name: "Meghna Joseph", department: "Engineering", designation: "QA Automation Engineer", email: "meghna.j@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP023", employee_name: "Pranav Kumar", department: "Engineering", designation: "Full Stack Developer", email: "pranav.k@hrms.local", reporting_manager_id: "EMP100" },
    { employee_id: "EMP024", employee_name: "Shruti Iyer", department: "Engineering", designation: "Release Engineer", email: "shruti.i@hrms.local", reporting_manager_id: "EMP100" },

    // Outside current manager's team (under EMP200)
    { employee_id: "EMP002", employee_name: "Rahul Menon", department: "Finance", designation: "Financial Analyst", email: "rahul.m@hrms.local", reporting_manager_id: "EMP200" },
    { employee_id: "EMP009", employee_name: "Deepak Joshi", department: "Finance", designation: "Senior Accountant", email: "deepak.j@hrms.local", reporting_manager_id: "EMP200" }
];

// ====================================
// 1. leave_types (reused from HR mock data)
// ====================================

export const initialLeaveTypes = hrLeaveTypes.map((type) => ({
    leave_type_id: type.id,
    leave_type_name: type.name,
    annual_limit: type.annualLimit,
    is_paid: type.isPaid,
    requires_document: type.requiresDocument,
    is_active: type.isActive
}));

// ====================================
// 5. holidays (reused from shared leaveMockData)
// ====================================

const HOLIDAY_DESCRIPTIONS = {
    "Republic Day": "National public holiday celebrating the Constitution of India.",
    "Labour Day": "International Workers' Day public holiday.",
    "Independence Day": "National Independence Day holiday.",
    "Gandhi Jayanti": "Birth anniversary of Mahatma Gandhi.",
    "Christmas": "Annual public holiday."
};

export const initialHolidays = baseHolidays.map((holiday) => ({
    holiday_id: holiday.id,
    holiday_name: holiday.name,
    holiday_date: holiday.date,
    description: HOLIDAY_DESCRIPTIONS[holiday.name] || "Company holiday"
}));

// Add one relative upcoming holiday on a working day so the calendar always shows a nearby company holiday
const nearbyHolidayISO = offsetWorkingISODate(7, initialHolidays);
if (!initialHolidays.some((h) => h.holiday_date === nearbyHolidayISO)) {
    initialHolidays.push({
        holiday_id: 99,
        holiday_name: "Foundation Day",
        holiday_date: nearbyHolidayISO,
        description: "Annual company foundation day holiday."
    });
}

// ====================================
// 2. leave_requests (aligned with leave_requests table)
// ====================================

const currentYear = new Date().getFullYear();

function buildRequest({
    request_id,
    employee_id,
    leave_type_id,
    assigned_reviewer_id,
    startOffset,
    endOffset,
    duration_type = "Full Day",
    half_day_session = null,
    reason,
    attachment_path = null,
    status = "Pending",
    appliedOffset = -2,
    updatedOffset = null
}) {
    const start_date = offsetWorkingISODate(startOffset, initialHolidays);
    const end_date =
        duration_type === "Half Day"
            ? start_date
            : offsetWorkingISODate(endOffset, initialHolidays);
    const total_days = calculateWorkingDays(
        start_date,
        end_date,
        duration_type,
        initialHolidays
    );

    return {
        request_id,
        employee_id,
        leave_type_id,
        assigned_reviewer_id,
        start_date,
        end_date,
        duration_type,
        half_day_session: duration_type === "Half Day" ? half_day_session || "AM" : null,
        total_days,
        reason,
        attachment_path,
        status,
        applied_at: offsetISODateTime(appliedOffset, 9, 30),
        updated_at: offsetISODateTime(updatedOffset ?? appliedOffset, 10, 0)
    };
}

export const initialLeaveRequests = [
    // Pending requests assigned to EMP100 (team members)
    buildRequest({
        request_id: "LR-2001",
        employee_id: "EMP001",
        leave_type_id: 1, // Casual Leave
        assigned_reviewer_id: "EMP100",
        startOffset: 3,
        endOffset: 4,
        reason: "Family function out of town",
        status: "Pending",
        appliedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2002",
        employee_id: "EMP007",
        leave_type_id: 2, // Sick Leave (requires doc - provided)
        assigned_reviewer_id: "EMP100",
        startOffset: 5,
        endOffset: 6,
        reason: "Scheduled medical check-up",
        attachment_path: "/uploads/medical-note-emp007.pdf",
        status: "Pending",
        appliedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2003",
        employee_id: "EMP019",
        leave_type_id: 1, // Half-day AM Casual Leave
        assigned_reviewer_id: "EMP100",
        startOffset: 2,
        endOffset: 2,
        duration_type: "Half Day",
        half_day_session: "AM",
        reason: "Personal bank work",
        status: "Pending",
        appliedOffset: 0
    }),
    buildRequest({
        request_id: "LR-2004",
        employee_id: "EMP020",
        leave_type_id: 4, // Unpaid Leave
        assigned_reviewer_id: "EMP100",
        startOffset: 7,
        endOffset: 8,
        reason: "Personal travel extension",
        status: "Pending",
        appliedOffset: -2
    }),
    buildRequest({
        request_id: "LR-2005",
        employee_id: "EMP021",
        leave_type_id: 2, // Sick Leave (missing doc - triggers validation!)
        assigned_reviewer_id: "EMP100",
        startOffset: 10,
        endOffset: 10,
        reason: "Dental appointment",
        attachment_path: null,
        status: "Pending",
        appliedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2006",
        employee_id: "EMP023",
        leave_type_id: 3, // Earned Leave (insufficient balance test case!)
        assigned_reviewer_id: "EMP100",
        startOffset: 14,
        endOffset: 18,
        reason: "Extended family vacation",
        status: "Pending",
        appliedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2007",
        employee_id: "EMP022",
        leave_type_id: 1, // Overlaps team member EMP006 (approved around today/+2)
        assigned_reviewer_id: "EMP100",
        startOffset: 1,
        endOffset: 2,
        reason: "Relative's wedding",
        status: "Pending",
        appliedOffset: 0
    }),

    // Approved & currently on leave today (EMP100's team)
    buildRequest({
        request_id: "LR-2008",
        employee_id: "EMP006",
        leave_type_id: 3, // Earned Leave
        assigned_reviewer_id: "EMP100",
        startOffset: -1,
        endOffset: 2,
        reason: "Annual family trip",
        status: "Approved",
        appliedOffset: -10,
        updatedOffset: -7
    }),
    buildRequest({
        request_id: "LR-2009",
        employee_id: "EMP024",
        leave_type_id: 2, // Sick Leave
        assigned_reviewer_id: "EMP100",
        startOffset: -1,
        endOffset: 1,
        reason: "Seasonal flu recovery",
        attachment_path: "/uploads/medical-note-emp024.pdf",
        status: "Approved",
        appliedOffset: -2,
        updatedOffset: -1
    }),

    // Approved upcoming leave (EMP100's team)
    buildRequest({
        request_id: "LR-2010",
        employee_id: "EMP008",
        leave_type_id: 1, // Casual Leave
        assigned_reviewer_id: "EMP100",
        startOffset: 11,
        endOffset: 12,
        reason: "Short personal break",
        status: "Approved",
        appliedOffset: -4,
        updatedOffset: -1
    }),

    // Previously decided this month / recent (for Approval History)
    buildRequest({
        request_id: "LR-2011",
        employee_id: "EMP001",
        leave_type_id: 1,
        assigned_reviewer_id: "EMP100",
        startOffset: -5,
        endOffset: -4,
        reason: "Home repair supervision",
        status: "Approved",
        appliedOffset: -9,
        updatedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2012",
        employee_id: "EMP007",
        leave_type_id: 3,
        assigned_reviewer_id: "EMP100",
        startOffset: -14,
        endOffset: -12,
        reason: "Personal travel",
        status: "Rejected",
        appliedOffset: -18,
        updatedOffset: -15
    }),
    buildRequest({
        request_id: "LR-2013",
        employee_id: "EMP019",
        leave_type_id: 3,
        assigned_reviewer_id: "EMP100",
        startOffset: -8,
        endOffset: -7,
        reason: "Weekend getaway",
        status: "Rejected",
        appliedOffset: -11,
        updatedOffset: -9
    }),

    // Outside current manager's team (assigned to EMP200 - MUST NOT show for EMP100)
    buildRequest({
        request_id: "LR-2090",
        employee_id: "EMP002",
        leave_type_id: 1,
        assigned_reviewer_id: "EMP200",
        startOffset: 2,
        endOffset: 3,
        reason: "Personal event",
        status: "Pending",
        appliedOffset: -1
    }),
    buildRequest({
        request_id: "LR-2091",
        employee_id: "EMP009",
        leave_type_id: 3,
        assigned_reviewer_id: "EMP200",
        startOffset: 0,
        endOffset: 2,
        reason: "Vacation",
        status: "Approved",
        appliedOffset: -5,
        updatedOffset: -3
    }),

    // Self-request by EMP100 (MUST NOT allow self-approval)
    buildRequest({
        request_id: "LR-2099",
        employee_id: "EMP100",
        leave_type_id: 1,
        assigned_reviewer_id: "EMP100",
        startOffset: 6,
        endOffset: 6,
        reason: "Personal appointment",
        status: "Pending",
        appliedOffset: -1
    })
];

// ====================================
// 3. leave_balances (aligned with leave_balances table)
// Note: remaining_days is ALWAYS computed as allocated_days - used_days.
// ====================================

export const initialLeaveBalances = [
    // Current Year - Team members under EMP100
    { balance_id: 1, employee_id: "EMP001", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 4 },
    { balance_id: 2, employee_id: "EMP001", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 1 },
    { balance_id: 3, employee_id: "EMP001", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 3 },

    { balance_id: 4, employee_id: "EMP006", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 2 },
    { balance_id: 5, employee_id: "EMP006", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 7 },

    { balance_id: 6, employee_id: "EMP007", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 3 },
    { balance_id: 7, employee_id: "EMP007", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 2 },

    { balance_id: 8, employee_id: "EMP008", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 10 }, // Low balance (2 left)
    { balance_id: 9, employee_id: "EMP008", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 2 },

    { balance_id: 10, employee_id: "EMP019", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 5 },
    { balance_id: 11, employee_id: "EMP019", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 4 },

    { balance_id: 12, employee_id: "EMP020", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 6 },
    { balance_id: 13, employee_id: "EMP020", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 4 },

    { balance_id: 14, employee_id: "EMP021", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 1 },
    { balance_id: 15, employee_id: "EMP021", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 5 },

    { balance_id: 16, employee_id: "EMP022", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 9 }, // Low balance (3 left)
    { balance_id: 17, employee_id: "EMP022", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 2 },

    { balance_id: 18, employee_id: "EMP023", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 14 }, // Low balance (1 left -> blocks LR-2006)
    { balance_id: 19, employee_id: "EMP023", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 3 },

    { balance_id: 20, employee_id: "EMP024", leave_type_id: 2, leave_year: currentYear, allocated_days: 10, used_days: 4 },
    { balance_id: 21, employee_id: "EMP024", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 2 },

    // Previous Year sample balances (for Year filter)
    { balance_id: 22, employee_id: "EMP001", leave_type_id: 1, leave_year: currentYear - 1, allocated_days: 12, used_days: 11 },
    { balance_id: 23, employee_id: "EMP006", leave_type_id: 3, leave_year: currentYear - 1, allocated_days: 15, used_days: 12 },
    { balance_id: 24, employee_id: "EMP007", leave_type_id: 2, leave_year: currentYear - 1, allocated_days: 10, used_days: 6 },
    { balance_id: 25, employee_id: "EMP008", leave_type_id: 1, leave_year: currentYear - 1, allocated_days: 12, used_days: 9 },

    // Outside EMP100's team (MUST NOT appear in Team Balances)
    { balance_id: 26, employee_id: "EMP002", leave_type_id: 1, leave_year: currentYear, allocated_days: 12, used_days: 3 },
    { balance_id: 27, employee_id: "EMP009", leave_type_id: 3, leave_year: currentYear, allocated_days: 15, used_days: 5 }
];

// ====================================
// 4. leave_approvals (aligned with leave_approvals table)
// ====================================

export const initialLeaveApprovals = [
    {
        approval_id: "APR-3001",
        request_id: "LR-2008",
        reviewer_id: "EMP100",
        decision: "Approved",
        remarks: "Handover completed with release team.",
        action_date: offsetISODateTime(-7, 14, 15)
    },
    {
        approval_id: "APR-3002",
        request_id: "LR-2009",
        reviewer_id: "EMP100",
        decision: "Approved",
        remarks: "Medical note verified; take rest.",
        action_date: offsetISODateTime(-1, 9, 20)
    },
    {
        approval_id: "APR-3003",
        request_id: "LR-2010",
        reviewer_id: "EMP100",
        decision: "Approved",
        remarks: "On-call rotation swapped with EMP008.",
        action_date: offsetISODateTime(-1, 16, 40)
    },
    {
        approval_id: "APR-3004",
        request_id: "LR-2011",
        reviewer_id: "EMP100",
        decision: "Approved",
        remarks: "Approved as per Casual Leave balance.",
        action_date: offsetISODateTime(0, 10, 5)
    },
    {
        approval_id: "APR-3005",
        request_id: "LR-2012",
        reviewer_id: "EMP100",
        decision: "Rejected",
        remarks: "Overlaps with critical QA regression milestone.",
        action_date: offsetISODateTime(-15, 17, 10)
    },
    {
        approval_id: "APR-3006",
        request_id: "LR-2013",
        reviewer_id: "EMP100",
        decision: "Rejected",
        remarks: "Release freeze window in effect.",
        action_date: offsetISODateTime(-9, 15, 30)
    },
    // Decision by EMP200 (must not appear in EMP100's history)
    {
        approval_id: "APR-3091",
        request_id: "LR-2091",
        reviewer_id: "EMP200",
        decision: "Approved",
        remarks: "Finance team coverage confirmed.",
        action_date: offsetISODateTime(-3, 11, 0)
    }
];

// ====================================
// 6. leave_history (aligned with leave_history table)
// ====================================

export const initialLeaveHistory = [
    {
        history_id: "HIS-4001",
        request_id: "LR-2008",
        action_by: "EMP100",
        action_type: "Leave Approved",
        previous_status: "Pending",
        new_status: "Approved",
        remarks: "Handover completed with release team.",
        action_date: offsetISODateTime(-7, 14, 15)
    },
    {
        history_id: "HIS-4002",
        request_id: "LR-2009",
        action_by: "EMP100",
        action_type: "Leave Approved",
        previous_status: "Pending",
        new_status: "Approved",
        remarks: "Medical note verified; take rest.",
        action_date: offsetISODateTime(-1, 9, 20)
    },
    {
        history_id: "HIS-4003",
        request_id: "LR-2010",
        action_by: "EMP100",
        action_type: "Leave Approved",
        previous_status: "Pending",
        new_status: "Approved",
        remarks: "On-call rotation swapped with EMP008.",
        action_date: offsetISODateTime(-1, 16, 40)
    },
    {
        history_id: "HIS-4004",
        request_id: "LR-2011",
        action_by: "EMP100",
        action_type: "Leave Approved",
        previous_status: "Pending",
        new_status: "Approved",
        remarks: "Approved as per Casual Leave balance.",
        action_date: offsetISODateTime(0, 10, 5)
    },
    {
        history_id: "HIS-4005",
        request_id: "LR-2012",
        action_by: "EMP100",
        action_type: "Leave Rejected",
        previous_status: "Pending",
        new_status: "Rejected",
        remarks: "Overlaps with critical QA regression milestone.",
        action_date: offsetISODateTime(-15, 17, 10)
    },
    {
        history_id: "HIS-4006",
        request_id: "LR-2013",
        action_by: "EMP100",
        action_type: "Leave Rejected",
        previous_status: "Pending",
        new_status: "Rejected",
        remarks: "Release freeze window in effect.",
        action_date: offsetISODateTime(-9, 15, 30)
    }
];

// ====================================
// INITIAL STATE FACTORY
// ====================================

export function createInitialManagerState() {
    return {
        currentManagerId: MOCK_CURRENT_MANAGER_ID,
        employees: mockEmployees,
        leaveTypes: initialLeaveTypes,
        holidays: initialHolidays,
        requests: initialLeaveRequests,
        balances: initialLeaveBalances,
        approvals: initialLeaveApprovals,
        history: initialLeaveHistory,
        feedback: null // { type: 'success' | 'error' | 'warning', message: string }
    };
}

// ====================================
// LOOKUP & DERIVED HELPERS
// ====================================

export function getTeamMembers(employees, managerId) {
    return employees.filter((emp) => emp.reporting_manager_id === managerId);
}

export function getTeamMemberIds(employees, managerId) {
    return new Set(getTeamMembers(employees, managerId).map((emp) => emp.employee_id));
}

export function findBalanceRecord(balances, employeeId, leaveTypeId, leaveYear) {
    return balances.find(
        (b) =>
            b.employee_id === employeeId &&
            b.leave_type_id === leaveTypeId &&
            Number(b.leave_year) === Number(leaveYear)
    );
}

export function getOverlappingTeamRequests(requests, targetRequest, teamIds) {
    return requests.filter(
        (req) =>
            req.request_id !== targetRequest.request_id &&
            req.employee_id !== targetRequest.employee_id &&
            teamIds.has(req.employee_id) &&
            req.status === "Approved" &&
            doRequestsOverlap(targetRequest, req)
    );
}

export function getOverlappingSelfRequests(requests, targetRequest) {
    return requests.filter(
        (req) =>
            req.request_id !== targetRequest.request_id &&
            req.employee_id === targetRequest.employee_id &&
            req.status === "Approved" &&
            doRequestsOverlap(targetRequest, req)
    );
}

export function isOnLeaveOnDate(request, dateISO) {
    if (!request || request.status !== "Approved") return false;
    return request.start_date <= dateISO && request.end_date >= dateISO;
}

export function computeManagerSummary(state, todayISO = getTodayISO()) {
    const team = getTeamMembers(state.employees, state.currentManagerId);
    const teamIds = new Set(team.map((emp) => emp.employee_id));

    const pendingAssigned = state.requests.filter(
        (req) =>
            req.status === "Pending" &&
            req.assigned_reviewer_id === state.currentManagerId &&
            teamIds.has(req.employee_id) &&
            req.employee_id !== state.currentManagerId
    );

    const onLeaveTodayRequests = state.requests.filter(
        (req) => teamIds.has(req.employee_id) && isOnLeaveOnDate(req, todayISO)
    );

    const onLeaveEmployeeIds = new Set(
        onLeaveTodayRequests.map((req) => req.employee_id)
    );

    const approvedThisMonth = state.approvals.filter(
        (apr) =>
            apr.reviewer_id === state.currentManagerId &&
            apr.decision === "Approved" &&
            isDateInCurrentMonth(apr.action_date, todayISO)
    ).length;

    const upcomingApproved = state.requests.filter(
        (req) =>
            teamIds.has(req.employee_id) &&
            req.status === "Approved" &&
            req.start_date > todayISO
    );

    const totalTeamMembers = team.length;
    const onLeaveCount = onLeaveEmployeeIds.size;
    const availableCount = Math.max(0, totalTeamMembers - onLeaveCount);
    const availabilityPercent =
        totalTeamMembers > 0
            ? Math.round((availableCount / totalTeamMembers) * 100)
            : 0;

    return {
        totalTeamMembers,
        pendingRequests: pendingAssigned.length,
        onLeaveToday: onLeaveCount,
        availableEmployees: availableCount,
        upcomingApprovedCount: upcomingApproved.length,
        approvedThisMonth,
        availabilityPercent
    };
}

// ====================================
// PURE BUSINESS LOGIC & REDUCER (Single-reviewer workflow)
// ====================================

export function processLeaveDecision(state, { requestId, decision, remarks = "" }) {
    if (decision !== "Approved" && decision !== "Rejected") {
        return {
            ...state,
            feedback: { type: "error", message: "Invalid decision action." }
        };
    }

    const request = state.requests.find((req) => req.request_id === requestId);
    if (!request) {
        return {
            ...state,
            feedback: { type: "error", message: "Leave request could not be found." }
        };
    }

    // Rule 1: Only assigned reviewer may process
    if (request.assigned_reviewer_id !== state.currentManagerId) {
        return {
            ...state,
            feedback: {
                type: "error",
                message: "You are not authorized to process requests assigned to another reviewer."
            }
        };
    }

    // Rule 2: Prevent self-approval
    if (request.employee_id === state.currentManagerId) {
        return {
            ...state,
            feedback: {
                type: "error",
                message: "Managers cannot approve or reject their own leave requests."
            }
        };
    }

    // Rules 3 & 4: Prevent duplicate decisions / only pending can be processed
    if (request.status !== "Pending") {
        return {
            ...state,
            feedback: {
                type: "error",
                message: `Request ${request.request_id} has already been processed (${request.status}).`
            }
        };
    }

    const cleanRemarks = String(remarks ?? "").trim();

    // Rejection remarks are mandatory
    if (decision === "Rejected" && !cleanRemarks) {
        return {
            ...state,
            feedback: {
                type: "error",
                message: "A rejection reason is required before rejecting a leave request."
            }
        };
    }

    const leaveType = state.leaveTypes.find(
        (type) => type.leave_type_id === request.leave_type_id
    );

    if (!leaveType || !leaveType.is_active) {
        return {
            ...state,
            feedback: {
                type: "error",
                message: "The leave category for this request is inactive or missing."
            }
        };
    }

    let nextBalances = state.balances;
    let overlapWarning = "";

    if (decision === "Approved") {
        // Rule 21: Supporting document check
        if (leaveType.requires_document && !request.attachment_path) {
            return {
                ...state,
                feedback: {
                    type: "error",
                    message: `${leaveType.leave_type_name} requires a supporting document before approval.`
                }
            };
        }

        // Rules 17 & 18: Recalculate working days excluding weekends & holidays
        const workingDays = calculateWorkingDays(
            request.start_date,
            request.end_date,
            request.duration_type,
            state.holidays
        );

        if (workingDays <= 0 || !Number.isInteger(workingDays * 2)) {
            return {
                ...state,
                feedback: {
                    type: "error",
                    message: "Selected dates contain no valid working days (weekends/holidays excluded)."
                }
            };
        }

        // Rule 20: Prevent overlapping active leave for the same employee & date/session
        const selfOverlaps = getOverlappingSelfRequests(state.requests, request);
        if (selfOverlaps.length > 0) {
            return {
                ...state,
                feedback: {
                    type: "error",
                    message: `This employee already has an approved leave request (${selfOverlaps[0].request_id}) overlapping these dates/session.`
                }
            };
        }

        // Rules 5, 6, 7, 8: Paid leave balance validation and deduction
        if (leaveType.is_paid) {
            const leaveYear = getYearFromISO(request.start_date);
            const balance = findBalanceRecord(
                state.balances,
                request.employee_id,
                request.leave_type_id,
                leaveYear
            );

            if (!balance) {
                return {
                    ...state,
                    feedback: {
                        type: "error",
                        message: `No ${leaveType.leave_type_name} balance allocation found for year ${leaveYear}.`
                    }
                };
            }

            const remaining = Number(balance.allocated_days) - Number(balance.used_days);
            if (!Number.isFinite(remaining) || workingDays > remaining) {
                return {
                    ...state,
                    feedback: {
                        type: "error",
                        message: `Insufficient ${leaveType.leave_type_name} balance. Required: ${workingDays} days, available: ${remaining} days.`
                    }
                };
            }

            nextBalances = state.balances.map((item) =>
                item.balance_id === balance.balance_id
                    ? {
                          ...item,
                          used_days: Number(item.used_days) + workingDays
                      }
                    : item
            );
        }

        // Rule 19: Warn about overlapping team leave (non-blocking)
        const teamIds = getTeamMemberIds(state.employees, state.currentManagerId);
        const teamOverlaps = getOverlappingTeamRequests(
            state.requests,
            request,
            teamIds
        );
        if (teamOverlaps.length > 0) {
            overlapWarning = ` Note: ${teamOverlaps.length} other team ${
                teamOverlaps.length === 1 ? "member is" : "members are"
            } also on approved leave during this period.`;
        }
    }

    const actionDate = new Date().toISOString();
    const approvalId = `APR-${3100 + state.approvals.length + 1}`;
    const historyId = `HIS-${4100 + state.history.length + 1}`;

    const nextRequests = state.requests.map((item) =>
        item.request_id === requestId
            ? {
                  ...item,
                  status: decision,
                  updated_at: actionDate
              }
            : item
    );

    const newApproval = {
        approval_id: approvalId,
        request_id: requestId,
        reviewer_id: state.currentManagerId,
        decision,
        remarks: cleanRemarks || (decision === "Approved" ? "Approved by manager." : ""),
        action_date: actionDate
    };

    const newHistoryEvent = {
        history_id: historyId,
        request_id: requestId,
        action_by: state.currentManagerId,
        action_type: decision === "Approved" ? "Leave Approved" : "Leave Rejected",
        previous_status: "Pending",
        new_status: decision,
        remarks: cleanRemarks || (decision === "Approved" ? "Approved by manager." : ""),
        action_date: actionDate
    };

    return {
        ...state,
        requests: nextRequests,
        balances: nextBalances,
        approvals: [newApproval, ...state.approvals],
        history: [newHistoryEvent, ...state.history],
        feedback: {
            type: overlapWarning ? "warning" : "success",
            message: `Request ${requestId} ${decision.toLowerCase()} successfully.${overlapWarning}`
        }
    };
}

export function managerLeaveReducer(state, action) {
    switch (action.type) {
        case "PROCESS_DECISION":
            return processLeaveDecision(state, action.payload);
        case "CLEAR_FEEDBACK":
            return { ...state, feedback: null };
        default:
            return state;
    }
}
