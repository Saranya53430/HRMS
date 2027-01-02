import { useState } from 'react';
import { Plus, X, Check, RotateCcw } from 'lucide-react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { StatusBadge } from '../components/StatusBadge';
import { isTaskOverdue } from '../performanceUtils';

export function ManagerTasks({
  teamMembers,
  projects,
  tasks,
  onAssignTask,
  onApproveTask,
  onSendBackTask,
}) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [employeeFilter, setEmployeeFilter] = useState('All');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [employeeId, setEmployeeId] = useState(teamMembers[0]?.id || '');
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [sendBackId, setSendBackId] = useState(null);
  const [sendBackComment, setSendBackComment] = useState('');
  const [sendBackError, setSendBackError] = useState('');

  const todayStr = new Date().toISOString().slice(0, 10);

  async function handleAssignSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!title.trim() || !description.trim() || !employeeId || !projectId || !dueDate) {
      setFormError('Please fill in all required task fields.');
      return;
    }

    if (dueDate < todayStr) {
      setFormError('Past due dates are not allowed. Please choose today or a future date.');
      return;
    }

    const emp = teamMembers.find((m) => m.id === employeeId);
    const proj = projects.find((p) => p.id === projectId);
    if (!emp || !proj) {
      setFormError('Tasks can only be assigned to your team members and team projects.');
      return;
    }

    setSaving(true);
    try {
      await onAssignTask({
        title: title.trim(),
        description: description.trim(),
        employeeId: emp.id,
        employeeName: emp.name,
        projectId: proj.id,
        projectName: proj.name,
        dueDate,
        priority,
      });
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('Medium');
      setShowForm(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to assign task.');
    } finally {
      setSaving(false);
    }
  }

  function handleSendBackSubmit(e) {
    e.preventDefault();
    if (!sendBackComment.trim()) {
      setSendBackError('Please enter a comment explaining the changes required.');
      return;
    }
    onSendBackTask(sendBackId, sendBackComment.trim());
    setSendBackId(null);
    setSendBackComment('');
    setSendBackError('');
  }

  const filtered = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.employeeName.toLowerCase().includes(search.toLowerCase());
    const matchesEmployee = employeeFilter === 'All' || t.employeeId === employeeFilter;
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Overdue' ? isTaskOverdue(t) : t.status === statusFilter);
    return matchesSearch && matchesEmployee && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Team Tasks</h2>
          <p className="text-xs text-gray-500">
            Assign tasks to your team, track status flow, and approve submitted work
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700"
        >
          <Plus size={16} /> Assign Task
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Assign New Task</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleAssignSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Task Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title"
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Assign Employee</label>
              <select
                required
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.id})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Select Project</label>
              <select
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Due Date</label>
              <input
                required
                type="date"
                min={todayStr}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-medium text-gray-600">Task Description</label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe expected deliverables..."
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            {formError && <p className="text-sm text-red-600 md:col-span-3">{formError}</p>}
            <button
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 md:col-span-3"
            >
              {saving ? 'Assigning...' : 'Save & Assign Task'}
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <div className="flex-1">
          <PerformanceFilters
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search tasks or team member..."
            status={statusFilter}
            onStatusChange={setStatusFilter}
            statusOptions={['All', 'Not Started', 'In Progress', 'In Review', 'Completed', 'Overdue']}
          />
        </div>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Team Members</option>
          {teamMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {sendBackId && (
        <form onSubmit={handleSendBackSubmit} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Send Task Back to In Progress</p>
            <button type="button" onClick={() => setSendBackId(null)} className="text-gray-400">
              <X size={16} />
            </button>
          </div>
          <textarea
            rows={2}
            value={sendBackComment}
            onChange={(e) => setSendBackComment(e.target.value)}
            placeholder="Enter manager comment explaining changes required..."
            className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
          />
          {sendBackError && <p className="mt-1 text-xs text-red-600">{sendBackError}</p>}
          <button className="mt-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700">
            Send Back
          </button>
        </form>
      )}

      <PerformanceTable
        data={filtered}
        emptyMessage="No tasks yet"
        columns={[
          {
            key: 'title',
            label: 'Task',
            render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">{row.title}</p>
                {row.managerComment && (
                  <p className="mt-0.5 text-xs text-amber-700">Manager Note: {row.managerComment}</p>
                )}
              </div>
            ),
          },
          { key: 'employeeName', label: 'Employee' },
          { key: 'projectName', label: 'Project' },
          { key: 'priority', label: 'Priority' },
          { key: 'dueDate', label: 'Due Date' },
          {
            key: 'status',
            label: 'Status',
            render: (row) => (
              <div className="flex flex-wrap items-center gap-1">
                <StatusBadge status={row.status} />
                {isTaskOverdue(row) && <StatusBadge status="Overdue" />}
              </div>
            ),
          },
          {
            key: 'action',
            label: 'Action',
            render: (row) =>
              row.status === 'In Review' ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onApproveTask(row.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 hover:underline"
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button
                    onClick={() => {
                      setSendBackId(row.id);
                      setSendBackComment('');
                      setSendBackError('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                  >
                    <RotateCcw size={13} /> Send Back
                  </button>
                </div>
              ) : (
                <span className="text-xs text-gray-400">
                  {row.completedAt ? `Done ${row.completedAt}` : '—'}
                </span>
              ),
          },
        ]}
      />
    </div>
  );
}

export default ManagerTasks;
