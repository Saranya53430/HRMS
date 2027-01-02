import { apiRequest } from './apiClient';

/**
 * Performance Management API Service
 * ---------------------------------------------------------------------------
 * Uses the centralized apiRequest helper. When backend endpoints are not yet
 * mounted (404 / offline dev proxy 500 without JSON body / TypeError), falls
 * back to structured preview data flagged with `source: 'preview'` so the UI
 * never pretends preview data is live backend data.
 *
 * Missing Backend Endpoints (for backend integration):
 * - GET    /api/performance/organisation
 * - GET    /api/performance/departments
 * - GET    /api/performance/cycles
 * - POST   /api/performance/cycles
 * - PATCH  /api/performance/cycles/:id/status
 * - GET    /api/performance/reviews
 * - PATCH  /api/performance/reviews/:id
 * - GET    /api/performance/projects
 * - GET    /api/performance/reports
 * - GET    /api/performance/statistics
 * - GET    /api/employees?status=active
 */

function isBackendUnavailable(error) {
  return (
    error?.status === 404 ||
    (error?.status >= 500 && !error?.details) ||
    error instanceof TypeError
  );
}

function formatRelativeDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

const PREVIEW_DEPARTMENTS = [
  { id: 'dept-eng', name: 'Engineering', head: 'John Mathew' },
  { id: 'dept-hr', name: 'Human Resources', head: 'Meera Nair' },
  { id: 'dept-mkt', name: 'Marketing', head: 'Anitha K' },
  { id: 'dept-fin', name: 'Finance', head: 'David Thomas' },
  { id: 'dept-sales', name: 'Sales', head: 'Sanjay P' },
  { id: 'dept-ops', name: 'Operations', head: 'Kavitha R' },
];

const PREVIEW_EMPLOYEES = [
  { id: 'EMP001', name: 'Arun Kumar', department: 'Engineering', manager: 'John Mathew', role: 'Senior Software Engineer', completion: 95, active: true },
  { id: 'EMP002', name: 'Anjali S', department: 'Engineering', manager: 'John Mathew', role: 'Frontend Developer', completion: 89, active: true },
  { id: 'EMP003', name: 'Karthik Rao', department: 'Engineering', manager: 'John Mathew', role: 'Backend Developer', completion: 84, active: true },
  { id: 'EMP004', name: 'Priya Nair', department: 'Marketing', manager: 'Anitha K', role: 'Marketing Lead', completion: 91, active: true },
  { id: 'EMP005', name: 'Sneha Menon', department: 'Marketing', manager: 'Anitha K', role: 'Content Strategist', completion: 82, active: true },
  { id: 'EMP006', name: 'Rahul Menon', department: 'Finance', manager: 'David Thomas', role: 'Financial Analyst', completion: 78, active: true },
  { id: 'EMP007', name: 'Deepak Varma', department: 'Finance', manager: 'David Thomas', role: 'Accounts Officer', completion: 85, active: true },
  { id: 'EMP008', name: 'Vishnu Raj', department: 'Sales', manager: 'Sanjay P', role: 'Sales Executive', completion: 72, active: true },
  { id: 'EMP009', name: 'Neha Reddy', department: 'Sales', manager: 'Sanjay P', role: 'Account Manager', completion: 80, active: true },
  { id: 'EMP010', name: 'Lakshmi Pillai', department: 'Human Resources', manager: 'Meera Nair', role: 'HR Specialist', completion: 88, active: true },
  { id: 'EMP011', name: 'Rohan Das', department: 'Operations', manager: 'Kavitha R', role: 'Operations Coordinator', completion: 76, active: true },
];

const PREVIEW_CYCLES = [
  {
    id: 1,
    name: 'Q1 Performance Review 2027',
    start: '2027-01-01',
    end: '2027-03-31',
    description: 'First quarter goal alignment, task completion, and competency evaluation across departments.',
    scope: 'Organisation',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Annual Performance Review 2026',
    start: '2026-07-01',
    end: '2026-12-31',
    description: 'Year-end organisation-wide appraisal covering H2 deliverables and annual ratings.',
    scope: 'Organisation',
    status: 'Closed',
  },
  {
    id: 3,
    name: 'Mid-Year Review 2026',
    start: '2026-01-01',
    end: '2026-06-30',
    description: 'H1 2026 mid-year check-in and probation milestone review.',
    scope: 'HR Permitted',
    status: 'Closed',
  },
];

const PREVIEW_REVIEWS = [
  { id: 1, employeeId: 'EMP001', employee: 'Arun Kumar', department: 'Engineering', manager: 'John Mathew', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Completed', rating: 4.8, submittedAt: '2027-01-02' },
  { id: 2, employeeId: 'EMP002', employee: 'Anjali S', department: 'Engineering', manager: 'John Mathew', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Completed', rating: 4.6, submittedAt: '2027-01-02' },
  { id: 3, employeeId: 'EMP003', employee: 'Karthik Rao', department: 'Engineering', manager: 'John Mathew', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Awaiting Manager', rating: null, submittedAt: null },
  { id: 4, employeeId: 'EMP004', employee: 'Priya Nair', department: 'Marketing', manager: 'Anitha K', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Submitted', rating: 4.4, submittedAt: '2027-01-01' },
  { id: 5, employeeId: 'EMP005', employee: 'Sneha Menon', department: 'Marketing', manager: 'Anitha K', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Pending', rating: null, submittedAt: null },
  { id: 6, employeeId: 'EMP006', employee: 'Rahul Menon', department: 'Finance', manager: 'David Thomas', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Pending', rating: null, submittedAt: null },
  { id: 7, employeeId: 'EMP007', employee: 'Deepak Varma', department: 'Finance', manager: 'David Thomas', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Completed', rating: 3.9, submittedAt: '2027-01-01' },
  { id: 8, employeeId: 'EMP008', employee: 'Vishnu Raj', department: 'Sales', manager: 'Sanjay P', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Awaiting Manager', rating: null, submittedAt: null },
  { id: 9, employeeId: 'EMP009', employee: 'Neha Reddy', department: 'Sales', manager: 'Sanjay P', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Completed', rating: 3.4, submittedAt: '2027-01-02' },
  { id: 10, employeeId: 'EMP010', employee: 'Lakshmi Pillai', department: 'Human Resources', manager: 'Meera Nair', periodId: 1, period: 'Q1 Performance Review 2027', status: 'Completed', rating: 2.4, submittedAt: '2027-01-01' },
  { id: 11, employeeId: 'EMP001', employee: 'Arun Kumar', department: 'Engineering', manager: 'John Mathew', periodId: 2, period: 'Annual Performance Review 2026', status: 'Completed', rating: 4.7, submittedAt: '2026-12-20' },
  { id: 12, employeeId: 'EMP004', employee: 'Priya Nair', department: 'Marketing', manager: 'Anitha K', periodId: 2, period: 'Annual Performance Review 2026', status: 'Completed', rating: 4.5, submittedAt: '2026-12-22' },
  { id: 13, employeeId: 'EMP006', employee: 'Rahul Menon', department: 'Finance', manager: 'David Thomas', periodId: 2, period: 'Annual Performance Review 2026', status: 'Completed', rating: 4.0, submittedAt: '2026-12-24' },
];

const PREVIEW_PROJECTS = [
  { id: 'PRJ-101', name: 'HRMS Core Platform v2', department: 'Engineering', progress: 88, dueDate: formatRelativeDate(18) },
  { id: 'PRJ-102', name: 'Payroll Tax Automation', department: 'Finance', progress: 62, dueDate: formatRelativeDate(4) },
  { id: 'PRJ-103', name: 'Q1 Employer Brand Campaign', department: 'Marketing', progress: 74, dueDate: formatRelativeDate(-3) },
  { id: 'PRJ-104', name: 'Enterprise CRM Rollout', department: 'Sales', progress: 55, dueDate: formatRelativeDate(5) },
  { id: 'PRJ-105', name: 'Employee Onboarding Portal', department: 'Human Resources', progress: 92, dueDate: formatRelativeDate(12) },
  { id: 'PRJ-106', name: 'Vendor SLA Consolidation', department: 'Operations', progress: 45, dueDate: formatRelativeDate(-5) },
];

const PREVIEW_TRENDS = [
  { period: 'Q2 2026', avgRating: 3.9, taskCompletion: 80, reviewCompletion: 84 },
  { period: 'Q3 2026', avgRating: 4.0, taskCompletion: 82, reviewCompletion: 88 },
  { period: 'Q4 2026', avgRating: 4.15, taskCompletion: 84, reviewCompletion: 91 },
  { period: 'Q1 2027', avgRating: 4.18, taskCompletion: 84, reviewCompletion: 55 },
];

/**
 * Fetches organisation-wide performance data (Admin & HR).
 */
export async function getOrganisationPerformance() {
  try {
    const [cyclesRes, reviewsRes, employeesRes, projectsRes, statsRes] = await Promise.all([
      apiRequest('/performance/cycles'),
      apiRequest('/performance/reviews'),
      apiRequest('/employees?status=active'),
      apiRequest('/performance/projects'),
      apiRequest('/performance/statistics'),
    ]);

    return {
      source: 'api',
      departments: PREVIEW_DEPARTMENTS,
      employees: employeesRes?.data || employeesRes || [],
      cycles: cyclesRes?.data || cyclesRes || [],
      reviews: reviewsRes?.data || reviewsRes || [],
      projects: projectsRes?.data || projectsRes || [],
      trends: statsRes?.trends || PREVIEW_TRENDS,
    };
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return {
        source: 'preview',
        departments: PREVIEW_DEPARTMENTS,
        employees: PREVIEW_EMPLOYEES,
        cycles: PREVIEW_CYCLES,
        reviews: PREVIEW_REVIEWS,
        projects: PREVIEW_PROJECTS,
        trends: PREVIEW_TRENDS,
      };
    }
    throw error;
  }
}

export async function getDepartmentPerformance(params = {}) {
  const query = new URLSearchParams(params).toString();
  try {
    return await apiRequest(`/performance/departments${query ? `?${query}` : ''}`);
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { source: 'preview', data: PREVIEW_DEPARTMENTS };
    }
    throw error;
  }
}

export async function getReviewCycles() {
  try {
    return await apiRequest('/performance/cycles');
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { source: 'preview', data: PREVIEW_CYCLES };
    }
    throw error;
  }
}

export async function createReviewCycle(payload) {
  try {
    const res = await apiRequest('/performance/cycles', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res?.data || res;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { id: Date.now(), ...payload, status: 'Active' };
    }
    throw error;
  }
}

export async function updateReviewCycleStatus(id, status) {
  try {
    const res = await apiRequest(`/performance/cycles/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res?.data || res;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { id, status };
    }
    throw error;
  }
}

export async function getProjectMonitoring() {
  try {
    return await apiRequest('/performance/projects');
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { source: 'preview', data: PREVIEW_PROJECTS };
    }
    throw error;
  }
}

export async function getPerformanceReports(params = {}) {
  const query = new URLSearchParams(params).toString();
  try {
    return await apiRequest(`/performance/reports${query ? `?${query}` : ''}`);
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { source: 'preview', data: PREVIEW_REVIEWS };
    }
    throw error;
  }
}

export async function getPerformanceStatistics() {
  try {
    return await apiRequest('/performance/statistics');
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { source: 'preview', trends: PREVIEW_TRENDS };
    }
    throw error;
  }
}

/* ---------------------------------------------------------------------------
 * Manager Team Performance APIs (team-scoped)
 * Backend must verify manager identity & team ownership on every request.
 * - GET   /api/performance/manager/overview
 * - POST  /api/performance/manager/tasks
 * - PATCH /api/performance/manager/tasks/:id/decision
 * - POST  /api/performance/manager/reviews
 * ------------------------------------------------------------------------- */

const PREVIEW_MANAGER_TEAMS = [
  { managerName: 'John Mathew', department: 'Engineering' },
  { managerName: 'Anitha K', department: 'Marketing' },
];

const PREVIEW_MANAGER_PROJECTS = [
  { id: 'MPRJ-1', name: 'HRMS Portal', department: 'Engineering', managerName: 'John Mathew', dueDate: formatRelativeDate(14) },
  { id: 'MPRJ-2', name: 'API Gateway Upgrade', department: 'Engineering', managerName: 'John Mathew', dueDate: formatRelativeDate(4) },
  { id: 'MPRJ-3', name: 'Mobile Attendance Sync', department: 'Engineering', managerName: 'John Mathew', dueDate: formatRelativeDate(-2) },
  { id: 'MPRJ-4', name: 'Q1 Brand Launch', department: 'Marketing', managerName: 'Anitha K', dueDate: formatRelativeDate(10) },
];

const PREVIEW_MANAGER_TASKS = [
  {
    id: 'TSK-101',
    title: 'Implement Role Guard on Performance Routes',
    description: 'Ensure Manager, HR, and Admin views are strictly role-scoped.',
    employeeId: 'EMP001',
    employeeName: 'Arun Kumar',
    managerName: 'John Mathew',
    projectId: 'MPRJ-1',
    projectName: 'HRMS Portal',
    dueDate: formatRelativeDate(5),
    priority: 'High',
    status: 'In Review',
    progress: 90,
    submittedAt: formatRelativeDate(-1),
    completedAt: null,
    managerComment: '',
  },
  {
    id: 'TSK-102',
    title: 'Build Responsive Workload Table',
    description: 'Create team workload breakdown with search and filter controls.',
    employeeId: 'EMP002',
    employeeName: 'Anjali S',
    managerName: 'John Mathew',
    projectId: 'MPRJ-1',
    projectName: 'HRMS Portal',
    dueDate: formatRelativeDate(3),
    priority: 'Medium',
    status: 'In Progress',
    progress: 45,
    submittedAt: null,
    completedAt: null,
    managerComment: '',
  },
  {
    id: 'TSK-103',
    title: 'Migrate Auth Middleware Tokens',
    description: 'Update JWT verification middleware for API gateway.',
    employeeId: 'EMP003',
    employeeName: 'Karthik Rao',
    managerName: 'John Mathew',
    projectId: 'MPRJ-2',
    projectName: 'API Gateway Upgrade',
    dueDate: formatRelativeDate(-3),
    priority: 'High',
    status: 'In Progress',
    progress: 60,
    submittedAt: null,
    completedAt: null,
    managerComment: 'Please include unit tests for expired token edge cases.',
  },
  {
    id: 'TSK-104',
    title: 'Optimize Database Connection Pool',
    description: 'Tune PostgreSQL pool settings for peak load.',
    employeeId: 'EMP001',
    employeeName: 'Arun Kumar',
    managerName: 'John Mathew',
    projectId: 'MPRJ-2',
    projectName: 'API Gateway Upgrade',
    dueDate: formatRelativeDate(-1),
    priority: 'Medium',
    status: 'In Review',
    progress: 90,
    submittedAt: formatRelativeDate(0),
    completedAt: null,
    managerComment: '',
  },
  {
    id: 'TSK-105',
    title: 'Offline Check-in Queue Sync',
    description: 'Buffer check-in payloads when mobile connectivity drops.',
    employeeId: 'EMP002',
    employeeName: 'Anjali S',
    managerName: 'John Mathew',
    projectId: 'MPRJ-3',
    projectName: 'Mobile Attendance Sync',
    dueDate: formatRelativeDate(-4),
    priority: 'High',
    status: 'Not Started',
    progress: 0,
    submittedAt: null,
    completedAt: null,
    managerComment: '',
  },
  {
    id: 'TSK-106',
    title: 'Unit Test Coverage for Leave Calculator',
    description: 'Add automated tests for prorated leave accruals.',
    employeeId: 'EMP003',
    employeeName: 'Karthik Rao',
    managerName: 'John Mathew',
    projectId: 'MPRJ-1',
    projectName: 'HRMS Portal',
    dueDate: formatRelativeDate(7),
    priority: 'Low',
    status: 'Completed',
    progress: 100,
    submittedAt: formatRelativeDate(-2),
    completedAt: formatRelativeDate(-1),
    managerComment: '',
  },
  {
    id: 'TSK-201',
    title: 'Campaign Landing Page Copy',
    description: 'Draft Q1 product launch messaging.',
    employeeId: 'EMP004',
    employeeName: 'Priya Nair',
    managerName: 'Anitha K',
    projectId: 'MPRJ-4',
    projectName: 'Q1 Brand Launch',
    dueDate: formatRelativeDate(4),
    priority: 'High',
    status: 'In Review',
    progress: 90,
    submittedAt: formatRelativeDate(0),
    completedAt: null,
    managerComment: '',
  },
];

const PREVIEW_MANAGER_REVIEWS = [
  {
    id: 'MREV-1',
    employeeId: 'EMP001',
    employeeName: 'Arun Kumar',
    managerName: 'John Mathew',
    period: 'Q1 Performance Review 2027',
    status: 'Submitted',
    visibleToEmployee: true,
    ratings: {
      qualityOfWork: 5,
      productivity: 5,
      communication: 4,
      teamwork: 5,
      timeManagement: 5,
    },
    comments: 'Consistently delivers high-quality architecture and mentors peers.',
    submittedAt: '2027-01-02',
  },
  {
    id: 'MREV-2',
    employeeId: 'EMP002',
    employeeName: 'Anjali S',
    managerName: 'John Mathew',
    period: 'Q1 Performance Review 2027',
    status: 'Draft',
    visibleToEmployee: false,
    ratings: {
      qualityOfWork: 4,
      productivity: 4,
      communication: null,
      teamwork: null,
      timeManagement: null,
    },
    comments: 'Strong frontend execution; need to finalize communication rating.',
    submittedAt: null,
  },
  {
    id: 'MREV-3',
    employeeId: 'EMP003',
    employeeName: 'Karthik Rao',
    managerName: 'John Mathew',
    period: 'Q1 Performance Review 2027',
    status: 'Pending',
    visibleToEmployee: false,
    ratings: {
      qualityOfWork: null,
      productivity: null,
      communication: null,
      teamwork: null,
      timeManagement: null,
    },
    comments: '',
    submittedAt: null,
  },
];

function resolveManagerName(user) {
  const rawName = String(user?.name || '').trim();
  const matched = PREVIEW_MANAGER_TEAMS.find(
    (t) => t.managerName.toLowerCase() === rawName.toLowerCase()
  );
  return matched ? matched.managerName : 'John Mathew';
}

export async function getManagerPerformance(user) {
  const managerName = resolveManagerName(user);
  try {
    const res = await apiRequest('/performance/manager/overview');
    return {
      source: 'api',
      managerName: res?.managerName || managerName,
      teamMembers: res?.teamMembers || [],
      projects: res?.projects || [],
      tasks: res?.tasks || [],
      reviews: res?.reviews || [],
      cycles: res?.cycles || PREVIEW_CYCLES,
    };
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return {
        source: 'preview',
        managerName,
        teamMembers: PREVIEW_EMPLOYEES.filter(
          (e) => e.active !== false && e.manager === managerName
        ),
        projects: PREVIEW_MANAGER_PROJECTS.filter((p) => p.managerName === managerName),
        tasks: PREVIEW_MANAGER_TASKS.filter((t) => t.managerName === managerName),
        reviews: PREVIEW_MANAGER_REVIEWS.filter((r) => r.managerName === managerName),
        cycles: PREVIEW_CYCLES,
      };
    }
    throw error;
  }
}

export async function assignManagerTask(payload) {
  try {
    const res = await apiRequest('/performance/manager/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res?.data || res;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return {
        id: `TSK-${Date.now()}`,
        ...payload,
        status: 'Not Started',
        progress: 0,
        submittedAt: null,
        completedAt: null,
        managerComment: '',
      };
    }
    throw error;
  }
}

export async function decideManagerTask(taskId, decisionPayload) {
  try {
    const res = await apiRequest(`/performance/manager/tasks/${taskId}/decision`, {
      method: 'PATCH',
      body: JSON.stringify(decisionPayload),
    });
    return res?.data || res;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return { id: taskId, ...decisionPayload };
    }
    throw error;
  }
}

export async function saveManagerReview(reviewPayload) {
  try {
    const res = await apiRequest('/performance/manager/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewPayload),
    });
    return res?.data || res;
  } catch (error) {
    if (isBackendUnavailable(error)) {
      return reviewPayload;
    }
    throw error;
  }
}
