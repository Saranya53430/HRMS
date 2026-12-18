/**
 * SAMPLE / DUMMY DATA FOR INITIAL DASHBOARD UI ONLY.
 * ---------------------------------------------------------------------------
 * Do NOT treat these values as real database records.
 * Once the backend module endpoints and PostgreSQL schema are ready,
 * replace these static placeholders with real REST API calls via `services/`.
 */

export const DASHBOARD_SUMMARY_STATS = [
  {
    id: 'total-employees',
    title: 'Total Employees',
    value: 128,
    trend: '+4 this month',
    subtitle: 'Sample organization headcount',
    accent: 'indigo',
  },
  {
    id: 'present-today',
    title: 'Present Today',
    value: 114,
    trend: '89.1%',
    subtitle: 'Sample daily check-in count',
    accent: 'emerald',
  },
  {
    id: 'pending-leaves',
    title: 'Pending Leave Requests',
    value: 9,
    trend: '3 urgent',
    subtitle: 'Awaiting manager review',
    accent: 'amber',
  },
  {
    id: 'active-vacancies',
    title: 'Active Job Vacancies',
    value: 6,
    trend: '4 departments',
    subtitle: 'Open sample requisitions',
    accent: 'sky',
  },
];

export const ATTENDANCE_OVERVIEW_DATA = [
  { department: 'Engineering', present: 42, absent: 3, onLeave: 2, rate: '89%' },
  { department: 'Human Resources', present: 11, absent: 0, onLeave: 1, rate: '92%' },
  { department: 'Finance & Payroll', present: 16, absent: 1, onLeave: 1, rate: '89%' },
  { department: 'Operations', present: 28, absent: 2, onLeave: 2, rate: '88%' },
  { department: 'Marketing', present: 17, absent: 1, onLeave: 1, rate: '89%' },
];

export const LEAVE_SUMMARY_DATA = [
  { type: 'Casual Leave', pending: 4, approved: 18, tone: 'indigo' },
  { type: 'Sick Leave', pending: 3, approved: 12, tone: 'amber' },
  { type: 'Earned / Annual Leave', pending: 2, approved: 25, tone: 'emerald' },
];

export const RECENT_ACTIVITIES_DATA = [
  {
    id: 'act-1',
    title: 'Leave request submitted',
    detail: 'Sample casual leave request for 2 days awaiting approval.',
    module: 'Leave Management',
    time: '15 mins ago',
  },
  {
    id: 'act-2',
    title: 'Morning attendance batch synced',
    detail: '114 sample employee check-ins recorded for today.',
    module: 'Attendance Management',
    time: '1 hour ago',
  },
  {
    id: 'act-3',
    title: 'New job requisition drafted',
    detail: 'Junior Software Developer opening added to recruitment queue.',
    module: 'Recruitment Management',
    time: '3 hours ago',
  },
  {
    id: 'act-4',
    title: 'Quarterly review cycle scheduled',
    detail: 'Performance review template prepared for team leads.',
    module: 'Performance Management',
    time: 'Yesterday',
  },
];
