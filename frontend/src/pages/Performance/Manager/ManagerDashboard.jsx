import { useMemo, useState } from 'react';
import {
  Users,
  ListTodo,
  AlertTriangle,
  ClipboardCheck,
  Search,
  Eye,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';
import { PerformanceCard } from '../components/PerformanceCard';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import {
  computeManagerProjects,
  getDaysOverdue,
  isTaskOverdue,
} from '../performanceUtils';

export function ManagerDashboard({
  teamMembers,
  tasks,
  projects,
  reviews,
  onApproveTask,
  onSendBackTask,
}) {
  const [search, setSearch] = useState('');
  const [workloadFilter, setWorkloadFilter] = useState('All');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [sendBackTarget, setSendBackTarget] = useState(null);
  const [sendBackComment, setSendBackComment] = useState('');
  const [sendBackError, setSendBackError] = useState('');

  const activeTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'Completed'),
    [tasks]
  );

  const overdueTasks = useMemo(
    () => tasks.filter((t) => isTaskOverdue(t)),
    [tasks]
  );

  const waitingApproval = useMemo(
    () => tasks.filter((t) => t.status === 'In Review'),
    [tasks]
  );

  const reviewsDueCount = useMemo(
    () => reviews.filter((r) => r.status !== 'Submitted').length,
    [reviews]
  );

  const computedProjects = useMemo(
    () => computeManagerProjects(projects, tasks),
    [projects, tasks]
  );

  const workloadRows = useMemo(() => {
    return teamMembers.map((member) => {
      const empTasks = tasks.filter((t) => t.employeeId === member.id);
      const openCount = empTasks.filter((t) => t.status !== 'Completed').length;
      const overdueCount = empTasks.filter((t) => isTaskOverdue(t)).length;
      const completedCount = empTasks.filter((t) => t.status === 'Completed').length;
      const onTimeRate =
        empTasks.length > 0
          ? Math.round(((empTasks.length - overdueCount) / empTasks.length) * 100)
          : 100;

      return {
        ...member,
        openTasks: openCount,
        overdueTasks: overdueCount,
        completedTasks: completedCount,
        onTimeRate,
        tasks: empTasks,
      };
    });
  }, [teamMembers, tasks]);

  const filteredWorkload = workloadRows.filter((row) => {
    const matchesSearch = row.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      workloadFilter === 'All' ||
      (workloadFilter === 'Has Overdue' && row.overdueTasks > 0) ||
      (workloadFilter === 'On Track' && row.overdueTasks === 0);
    return matchesSearch && matchesFilter;
  });

  function handleConfirmSendBack(e) {
    e.preventDefault();
    if (!sendBackComment.trim()) {
      setSendBackError('Please enter a comment explaining the required changes.');
      return;
    }
    onSendBackTask(sendBackTarget.id, sendBackComment.trim());
    setSendBackTarget(null);
    setSendBackComment('');
    setSendBackError('');
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PerformanceCard
          title="Team Members"
          value={`${teamMembers.length}`}
          subtitle="Direct reports"
          icon={Users}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <PerformanceCard
          title="Active Tasks"
          value={`${activeTasks.length}`}
          subtitle={`${tasks.filter((t) => t.status === 'Completed').length} completed`}
          icon={ListTodo}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <PerformanceCard
          title="Overdue Tasks"
          value={`${overdueTasks.length}`}
          subtitle={overdueTasks.length ? 'Needs attention' : 'All on schedule'}
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBg="bg-red-50"
        />
        <PerformanceCard
          title="Reviews Due"
          value={`${reviewsDueCount}`}
          subtitle={`${reviews.filter((r) => r.status === 'Submitted').length} submitted`}
          icon={ClipboardCheck}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-gray-900">Team Workload</h3>
            <p className="text-xs text-gray-500">
              Monitor open tasks, overdue items, and on-time delivery for your team
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 text-gray-400" size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee..."
                className="rounded-lg border border-gray-200 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={workloadFilter}
              onChange={(e) => setWorkloadFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="All">All Team Members</option>
              <option value="Has Overdue">Has Overdue Tasks</option>
              <option value="On Track">On Track</option>
            </select>
          </div>
        </div>

        <PerformanceTable
          data={filteredWorkload}
          emptyMessage="No team members match the current filter."
          columns={[
            {
              key: 'name',
              label: 'Employee Name',
              render: (row) => (
                <button
                  onClick={() => setSelectedEmployee(row)}
                  className="text-left font-semibold text-indigo-600 hover:underline"
                >
                  {row.name}
                </button>
              ),
            },
            { key: 'openTasks', label: 'Open Tasks' },
            {
              key: 'overdueTasks',
              label: 'Overdue Tasks',
              render: (row) => (
                <span className={row.overdueTasks > 0 ? 'font-semibold text-red-600' : 'text-gray-600'}>
                  {row.overdueTasks}
                </span>
              ),
            },
            {
              key: 'onTimeRate',
              label: 'On-time Rate',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <div className="w-20">
                    <ProgressBar
                      value={row.onTimeRate}
                      color={row.onTimeRate >= 80 ? 'bg-green-500' : 'bg-amber-500'}
                    />
                  </div>
                  <span className="text-xs font-medium">{row.onTimeRate}%</span>
                </div>
              ),
            },
            {
              key: 'action',
              label: 'Action',
              render: (row) => (
                <button
                  onClick={() => setSelectedEmployee(row)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  <Eye size={13} /> View Details
                </button>
              ),
            },
          ]}
        />
      </div>

      {selectedEmployee && (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {selectedEmployee.name} — Task Details
              </h3>
              <p className="text-xs text-gray-500">
                {selectedEmployee.role} · {selectedEmployee.openTasks} open · {selectedEmployee.overdueTasks} overdue
              </p>
            </div>
            <button
              onClick={() => setSelectedEmployee(null)}
              className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={18} />
            </button>
          </div>

          <PerformanceTable
            data={selectedEmployee.tasks}
            emptyMessage="No tasks yet"
            columns={[
              {
                key: 'title',
                label: 'Task',
                render: (t) => (
                  <div>
                    <p className="font-semibold text-gray-800">{t.title}</p>
                    {t.managerComment && (
                      <p className="mt-0.5 text-xs text-amber-700">Note: {t.managerComment}</p>
                    )}
                  </div>
                ),
              },
              { key: 'projectName', label: 'Project' },
              { key: 'dueDate', label: 'Due Date' },
              {
                key: 'status',
                label: 'Status',
                render: (t) => (
                  <div className="flex flex-wrap items-center gap-1">
                    <StatusBadge status={t.status} />
                    {isTaskOverdue(t) && <StatusBadge status="Overdue" />}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="text-base font-bold text-gray-900">Waiting for My Approval</h3>
          <p className="mb-3 text-xs text-gray-500">
            Tasks submitted by your team for review
          </p>

          {!waitingApproval.length ? (
            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 py-8 text-center text-sm text-gray-500">
              No tasks waiting for approval.
            </div>
          ) : (
            <div className="space-y-2.5">
              {waitingApproval.map((task) => (
                <div key={task.id} className="rounded-lg border border-gray-200 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{task.title}</p>
                      <p className="text-xs text-gray-500">
                        {task.employeeName} · Submitted: {task.submittedAt || 'Today'}
                      </p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => onApproveTask(task.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                    >
                      <Check size={13} /> Approve
                    </button>
                    <button
                      onClick={() => {
                        setSendBackTarget(task);
                        setSendBackComment('');
                        setSendBackError('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                    >
                      <RotateCcw size={13} /> Send Back
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {sendBackTarget && (
            <form onSubmit={handleConfirmSendBack} className="mt-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-800">
                  Send Back: {sendBackTarget.title}
                </p>
                <button type="button" onClick={() => setSendBackTarget(null)} className="text-gray-400">
                  <X size={14} />
                </button>
              </div>
              <textarea
                rows={2}
                value={sendBackComment}
                onChange={(e) => setSendBackComment(e.target.value)}
                placeholder="Explain the changes required..."
                className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs outline-none focus:border-indigo-500"
              />
              {sendBackError && <p className="mt-1 text-xs text-red-600">{sendBackError}</p>}
              <button className="mt-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700">
                Confirm Send Back
              </button>
            </form>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="text-base font-bold text-gray-900">Project Progress</h3>
          <p className="mb-3 text-xs text-gray-500">
            Calculated from average progress of assigned team tasks
          </p>
          {!computedProjects.length ? (
            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-4 py-8 text-center text-sm text-gray-500">
              No projects assigned to your team.
            </div>
          ) : (
            <div className="space-y-3">
              {computedProjects.map((project) => {
                const barColor =
                  project.computedStatus === 'Delayed'
                    ? 'bg-red-500'
                    : project.computedStatus === 'At Risk'
                      ? 'bg-amber-500'
                      : 'bg-green-500';
                return (
                  <div key={project.id} className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-800">{project.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-700">{project.progress}%</span>
                        <StatusBadge status={project.computedStatus} />
                      </div>
                    </div>
                    <ProgressBar value={project.progress} color={barColor} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="text-base font-bold text-gray-900">Overdue Tasks</h3>
        <p className="mb-3 text-xs text-gray-500">
          Tasks past their due date that are not yet completed
        </p>
        <PerformanceTable
          data={overdueTasks}
          emptyMessage="No overdue tasks in your team."
          columns={[
            {
              key: 'employeeName',
              label: 'Employee Name',
              render: (row) => <span className="font-semibold text-gray-900">{row.employeeName}</span>,
            },
            { key: 'title', label: 'Task Name' },
            { key: 'dueDate', label: 'Due Date' },
            {
              key: 'daysOverdue',
              label: 'Days Overdue',
              render: (row) => (
                <span className="font-semibold text-red-600">{getDaysOverdue(row)} days</span>
              ),
            },
            {
              key: 'status',
              label: 'Current Status',
              render: (row) => (
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={row.status} />
                  <StatusBadge status="Overdue" />
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

export default ManagerDashboard;
