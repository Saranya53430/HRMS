// ====================================
// HR DASHBOARD SUMMARY
// ====================================

export const hrSummary = {
    totalEmployees: 120,
    pendingRequests: 5,
    onLeaveToday: 8,
    leaveTypes: 4,
};

// ====================================
// PENDING LEAVE REQUESTS
// ====================================

export const pendingLeaves = [
    {
        id: 1,
        employeeId: "EMP001",
        employee: "Aswin Hrishikesh",
        department: "Engineering",
        leaveType: "Casual Leave",
        startDate: "11 Jan 2027",
        endDate: "12 Jan 2027",
        days: 2,
        reason: "Family function",
        status: "Pending",
    },
    {
        id: 2,
        employeeId: "EMP002",
        employee: "Rahul Menon",
        department: "Finance",
        leaveType: "Sick Leave",
        startDate: "13 Jan 2027",
        endDate: "13 Jan 2027",
        days: 1,
        reason: "Fever",
        status: "Pending",
    },
    {
        id: 3,
        employeeId: "EMP003",
        employee: "Anjali Nair",
        department: "Design",
        leaveType: "Earned Leave",
        startDate: "18 Jan 2027",
        endDate: "20 Jan 2027",
        days: 3,
        reason: "Personal travel",
        status: "Pending",
    },
    {
        id: 4,
        employeeId: "EMP004",
        employee: "Arjun Kumar",
        department: "Marketing",
        leaveType: "Casual Leave",
        startDate: "21 Jan 2027",
        endDate: "21 Jan 2027",
        days: 1,
        reason: "Personal work",
        status: "Pending",
    },
    {
        id: 5,
        employeeId: "EMP005",
        employee: "Neha Thomas",
        department: "Sales",
        leaveType: "Unpaid Leave",
        startDate: "25 Jan 2027",
        endDate: "25 Jan 2027",
        days: 1,
        reason: "Family requirement",
        status: "Pending",
    },
];

// ====================================
// EMPLOYEE LEAVE ALLOCATIONS
// ====================================

export const leaveAllocations = [
    {
        id: 1,
        employeeId: "EMP001",
        employee: "Aswin Hrishikesh",
        department: "Engineering",
        leaveType: "Casual Leave",
        allocated: 12,
        used: 4,
    },
    {
        id: 2,
        employeeId: "EMP002",
        employee: "Rahul Menon",
        department: "Finance",
        leaveType: "Sick Leave",
        allocated: 10,
        used: 1,
    },
    {
        id: 3,
        employeeId: "EMP003",
        employee: "Anjali Nair",
        department: "Design",
        leaveType: "Earned Leave",
        allocated: 15,
        used: 3,
    },
    {
        id: 4,
        employeeId: "EMP004",
        employee: "Arjun Kumar",
        department: "Marketing",
        leaveType: "Casual Leave",
        allocated: 12,
        used: 6,
    },
    {
        id: 5,
        employeeId: "EMP005",
        employee: "Neha Thomas",
        department: "Sales",
        leaveType: "Sick Leave",
        allocated: 10,
        used: 2,
    },
    {
        id: 6,
        employeeId: "EMP001",
        employee: "Aswin Hrishikesh",
        department: "Engineering",
        leaveType: "Earned Leave",
        allocated: 15,
        used: 3,
    },
];

// ====================================
// LEAVE TYPES
// ====================================

export const leaveTypes = [
    {
        id: 1,
        name: "Casual Leave",
        annualLimit: 12,
        isPaid: true,
        requiresDocument: false,
        isActive: true,
    },
    {
        id: 2,
        name: "Sick Leave",
        annualLimit: 10,
        isPaid: true,
        requiresDocument: true,
        isActive: true,
    },
    {
        id: 3,
        name: "Earned Leave",
        annualLimit: 15,
        isPaid: true,
        requiresDocument: false,
        isActive: true,
    },
    {
        id: 4,
        name: "Unpaid Leave",
        annualLimit: null,
        isPaid: false,
        requiresDocument: false,
        isActive: true,
    },
];