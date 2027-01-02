import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  FolderKanban,
  FileBarChart,
  Globe,
  ListTodo,
  ClipboardCheck,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Loader2,
  Lock,
} from 'lucide-react';
import { useAuthPlaceholder } from '../../hooks/useAuthPlaceholder';
import { ROLES, normalizeRole } from '../../utils/roles';
import {
  getOrganisationPerformance,
  createReviewCycle,
  updateReviewCycleStatus,
  getManagerPerformance,
  assignManagerTask,
  decideManagerTask,
  saveManagerReview,
} from '../../services/performanceService';

// HR Views
import { HRDashboard } from './HR/HRDashboard';
import { DepartmentPerformance } from './HR/DepartmentPerformance';
import { ReviewCycles } from './HR/ReviewCycles';
import { ProjectOverview } from './HR/ProjectOverview';
import { PerformanceReports as HRPerformanceReports } from './HR/PerformanceReports';

// Admin Views
import { AdminDashboard } from './Admin/AdminDashboard';
import { OrganisationPerformance } from './Admin/OrganisationPerformance';
import { DepartmentManagement } from './Admin/DepartmentManagement';
import { ReviewCycleManagement } from './Admin/ReviewCycleManagement';
import { ProjectMonitoring } from './Admin/ProjectMonitoring';
import { PerformanceReports as AdminPerformanceReports } from './Admin/PerformanceReports';

// Manager Views
import { ManagerDashboard } from './Manager/ManagerDashboard';
import { ManagerTasks } from './Manager/ManagerTasks';
import { ManagerProjects } from './Manager/ManagerProjects';
import { ManagerReviews } from './Manager/ManagerReviews';
import { ManagerReports } from './Manager/ManagerReports';

const HR_NAV_ITEMS = [
  { id: 'dashboard', label: 'HR Dashboard', icon: LayoutDashboard },
  { id: 'departments', label: 'Department Performance', icon: Building2 },
  { id: 'cycles', label: 'Review Cycles', icon: CalendarDays },
  { id: 'projects', label: 'Project Overview', icon: FolderKanban },
  { id: 'reports', label: 'Performance Reports', icon: FileBarChart },
];

const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
  { id: 'organisation', label: 'Organisation Performance', icon: Globe },
  { id: 'departments', label: 'Department Management', icon: Building2 },
  { id: 'cycles', label: 'Review Cycle Management', icon: CalendarDays },
  { id: 'projects', label: 'Project Monitoring', icon: FolderKanban },
  { id: 'reports', label: 'Performance Reports', icon: FileBarChart },
];

const MANAGER_NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'reviews', label: 'Reviews', icon: ClipboardCheck },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

export function PerformancePage() {
  const { user } = useAuthPlaceholder();
  const role = normalizeRole(user?.role);
  const isAdmin = role === ROLES.ADMIN;
  const isHR = role === ROLES.HR;
  const isManager = role === ROLES.MANAGER;
  const hasAccess = isAdmin || isHR || isManager;

  const navItems = isAdmin
    ? ADMIN_NAV_ITEMS
    : isManager
      ? MANAGER_NAV_ITEMS
      : HR_NAV_ITEMS;
  const [activeTab, setActiveTab] = useState('dashboard');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [projects, setProjects] = useState([]);
  const [trends, setTrends] = useState([]);

  // Manager-scoped state
  const [managerTeam, setManagerTeam] = useState([]);
  const [managerTasks, setManagerTasks] = useState([]);
  const [managerProjects, setManagerProjects] = useState([]);
  const [managerReviews, setManagerReviews] = useState([]);

  const loadData = useCallback(async () => {
    if (!hasAccess) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isManager) {
        const data = await getManagerPerformance(user);
        setManagerTeam(data.teamMembers);
        setManagerTasks(data.tasks);
        setManagerProjects(data.projects);
        setManagerReviews(data.reviews);
        setCycles(data.cycles);
      } else {
        const data = await getOrganisationPerformance();
        setDepartments(data.departments);
        setEmployees(data.employees);
        setCycles(data.cycles);
        setReviews(data.reviews);
        setProjects(data.projects);
        setTrends(data.trends || []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load performance management data.');
    } finally {
      setLoading(false);
    }
  }, [hasAccess, isManager, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setActiveTab('dashboard');
  }, [role]);

  async function handleCreateCycle(payload) {
    const created = await createReviewCycle(payload);
    setCycles((prev) => [created, ...prev]);
  }

  async function handleToggleCycle(id, nextStatus) {
    try {
      await updateReviewCycleStatus(id, nextStatus);
      setCycles((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
      );
    } catch (err) {
      setError(err?.message || 'Failed to update review cycle status.');
    }
  }

  async function handleAssignManagerTask(payload) {
    const created = await assignManagerTask(payload);
    setManagerTasks((prev) => [created, ...prev]);
  }

  async function handleApproveManagerTask(taskId) {
    const completedAt = new Date().toISOString().slice(0, 10);
    await decideManagerTask(taskId, {
      status: 'Completed',
      progress: 100,
      completedAt,
    });
    setManagerTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: 'Completed', progress: 100, completedAt } : t
      )
    );
  }

  async function handleSendBackManagerTask(taskId, comment) {
    await decideManagerTask(taskId, {
      status: 'In Progress',
      progress: 50,
      managerComment: comment,
    });
    setManagerTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: 'In Progress', progress: 50, managerComment: comment }
          : t
      )
    );
  }

  async function handleSaveManagerReview(updatedReview) {
    const saved = await saveManagerReview(updatedReview);
    setManagerReviews((prev) =>
      prev.map((r) => (r.id === saved.id ? saved : r))
    );
  }

  const renderRoleContent = () => {
    if (!hasAccess) {
      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-10 text-center">
          <Lock size={28} className="text-amber-600" />
          <h2 className="mt-3 text-base font-bold text-gray-900">
            HR or Admin Access Required
          </h2>
          <p className="mt-1 max-w-md text-xs text-gray-600">
            The Performance Management module is scoped to HR and Admin roles. Please sign in as HR or Admin to access these dashboards.
          </p>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-16 text-gray-500">
          <Loader2 size={28} className="animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-medium">Loading performance dashboard...</p>
        </div>
      );
    }

    if (error && (isManager ? !managerTeam.length : !employees.length)) {
      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle size={28} className="text-red-600" />
          <p className="mt-2 text-sm font-semibold text-red-800">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      );
    }

    if (isManager) {
      switch (activeTab) {
        case 'dashboard':
          return (
            <ManagerDashboard
              teamMembers={managerTeam}
              tasks={managerTasks}
              projects={managerProjects}
              reviews={managerReviews}
              onApproveTask={handleApproveManagerTask}
              onSendBackTask={handleSendBackManagerTask}
            />
          );
        case 'tasks':
          return (
            <ManagerTasks
              teamMembers={managerTeam}
              projects={managerProjects}
              tasks={managerTasks}
              onAssignTask={handleAssignManagerTask}
              onApproveTask={handleApproveManagerTask}
              onSendBackTask={handleSendBackManagerTask}
            />
          );
        case 'projects':
          return <ManagerProjects projects={managerProjects} tasks={managerTasks} />;
        case 'reviews':
          return (
            <ManagerReviews
              reviews={managerReviews}
              onSaveReview={handleSaveManagerReview}
            />
          );
        case 'reports':
          return (
            <ManagerReports
              teamMembers={managerTeam}
              tasks={managerTasks}
              reviews={managerReviews}
              cycles={cycles}
            />
          );
        default:
          return (
            <ManagerDashboard
              teamMembers={managerTeam}
              tasks={managerTasks}
              projects={managerProjects}
              reviews={managerReviews}
              onApproveTask={handleApproveManagerTask}
              onSendBackTask={handleSendBackManagerTask}
            />
          );
      }
    }

    if (isAdmin) {
      switch (activeTab) {
        case 'dashboard':
          return (
            <AdminDashboard
              departments={departments}
              employees={employees}
              reviews={reviews}
              cycles={cycles}
              projects={projects}
            />
          );
        case 'organisation':
          return (
            <OrganisationPerformance
              departments={departments}
              employees={employees}
              reviews={reviews}
              cycles={cycles}
              projects={projects}
              trends={trends}
            />
          );
        case 'departments':
          return (
            <DepartmentManagement
              departments={departments}
              employees={employees}
              reviews={reviews}
              cycles={cycles}
            />
          );
        case 'cycles':
          return (
            <ReviewCycleManagement
              cycles={cycles}
              departments={departments}
              employees={employees}
              reviews={reviews}
              onCreateCycle={handleCreateCycle}
              onToggleCycle={handleToggleCycle}
            />
          );
        case 'projects':
          return <ProjectMonitoring projects={projects} departments={departments} />;
        case 'reports':
          return (
            <AdminPerformanceReports
              departments={departments}
              employees={employees}
              reviews={reviews}
              cycles={cycles}
              projects={projects}
            />
          );
        default:
          return (
            <AdminDashboard
              departments={departments}
              employees={employees}
              reviews={reviews}
              cycles={cycles}
              projects={projects}
            />
          );
      }
    }

    // HR Role Views
    switch (activeTab) {
      case 'dashboard':
        return (
          <HRDashboard
            departments={departments}
            employees={employees}
            reviews={reviews}
            cycles={cycles}
            projects={projects}
          />
        );
      case 'departments':
        return (
          <DepartmentPerformance
            departments={departments}
            employees={employees}
            reviews={reviews}
            cycles={cycles}
          />
        );
      case 'cycles':
        return (
          <ReviewCycles
            cycles={cycles}
            employees={employees}
            reviews={reviews}
            onCreateCycle={handleCreateCycle}
            onToggleCycle={handleToggleCycle}
          />
        );
      case 'projects':
        return <ProjectOverview projects={projects} departments={departments} />;
      case 'reports':
        return (
          <HRPerformanceReports
            departments={departments}
            employees={employees}
            reviews={reviews}
            cycles={cycles}
          />
        );
      default:
        return (
          <HRDashboard
            departments={departments}
            employees={employees}
            reviews={reviews}
            cycles={cycles}
            projects={projects}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-4">
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2 text-xs text-gray-400">
          <span>Dashboard</span>
          <ChevronRight size={13} />
          <span className="font-medium text-gray-700">Performance Management</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {isAdmin
                ? 'Admin Performance Management'
                : isManager
                  ? 'Team Performance'
                  : 'HR Performance Management'}
            </h1>
            <p className="mt-0.5 text-xs text-gray-500">
              {isAdmin
                ? 'Organisation-wide performance monitoring, review cycle administration, and analytics.'
                : isManager
                  ? 'Monitor your assigned team workload, tasks, project progress, and performance reviews.'
                  : 'Manage HR performance operations, department metrics, review periods, and reports.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              {isAdmin ? 'Admin' : isManager ? 'Manager' : isHR ? 'HR Administrator' : user?.role || 'Restricted'}
            </span>
          </div>
        </div>
      </div>

      {error && (isManager ? managerTeam.length > 0 : employees.length > 0) && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <span>{error}</span>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {hasAccess && (
        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-gray-200">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                  activeTab === item.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {renderRoleContent()}
    </div>
  );
}

export default PerformancePage;
