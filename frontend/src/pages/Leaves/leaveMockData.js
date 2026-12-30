export const leaveBalances = [
    {
        id: 1,
        name: "Casual Leave",
        total: 12,
        used: 4,
    },
    {
        id: 2,
        name: "Sick Leave",
        total: 10,
        used: 1,
    },
    {
        id: 3,
        name: "Earned Leave",
        total: 15,
        used: 3,
    },
];

export const leaveRequests = [
    {
        id: 1,
        type: "Casual Leave",
        startDate: "11 Jan 2027",
        endDate: "12 Jan 2027",
        days: 2,
        status: "Pending",
    },
    {
        id: 2,
        type: "Sick Leave",
        startDate: "04 Jan 2027",
        endDate: "04 Jan 2027",
        days: 1,
        status: "Approved",
    },
    {
        id: 3,
        type: "Earned Leave",
        startDate: "15 Jan 2027",
        endDate: "15 Jan 2027",
        days: 1,
        status: "Rejected",
    },
];

export const holidays = [
    {
        id: 1,
        name: "Republic Day",
        date: "2027-01-26",
    },
    {
        id: 2,
        name: "Labour Day",
        date: "2027-05-01",
    },
    {
        id: 3,
        name: "Independence Day",
        date: "2027-08-15",
    },
    {
        id: 4,
        name: "Gandhi Jayanti",
        date: "2027-10-02",
    },
    {
        id: 5,
        name: "Christmas",
        date: "2027-12-25",
    },
];

export const pendingRequests = leaveRequests.filter(
    (request) => request.status === "Pending"
).length;