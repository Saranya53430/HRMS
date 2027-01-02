import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { isReviewSubmitted, validateReviewCycle } from '../performanceUtils';

export function ReviewCycleManagement({ cycles, departments, employees, reviews, onCreateCycle, onToggleCycle }) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const activeStaff = employees.filter((e) => e.active !== false);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    const validationError = validateReviewCycle({ name, start, end, description }, cycles);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      await onCreateCycle({
        name: name.trim(),
        start,
        end,
        description: description.trim(),
        scope: 'Organisation',
      });
      setName('');
      setStart('');
      setEnd('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      setError(err?.message || 'Failed to create organisation review cycle.');
    } finally {
      setSaving(false);
    }
  }

  const visibleCycles = cycles.filter((c) => filter === 'All' || c.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Organisation Review Cycle Management</h2>
          <p className="text-xs text-gray-500">
            Configure organisation-wide review periods, open/close cycles, and monitor completion across departments
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700"
        >
          <Plus size={16} /> Create Organisation Cycle
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex justify-between">
            <h3 className="font-semibold text-gray-900">Configure Review Period</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cycle name (e.g. Q2 Review 2027)"
              className="rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <input
              required
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500"
            />
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Organisation-wide review cycle description..."
              className="rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500 md:col-span-3"
            />
            {error && <p className="text-sm text-red-600 md:col-span-3">{error}</p>}
            <button
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 md:col-span-3"
            >
              {saving ? 'Saving...' : 'Save Review Cycle'}
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {['All', 'Active', 'Closed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              filter === tab
                ? 'bg-indigo-600 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {tab === 'All' ? `All (${cycles.length})` : `${tab} (${cycles.filter((c) => c.status === tab).length})`}
          </button>
        ))}
      </div>

      <PerformanceTable
        data={visibleCycles}
        emptyMessage="No review cycles found."
        columns={[
          {
            key: 'name',
            label: 'Cycle',
            render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">{row.name}</p>
                {row.description && <p className="text-xs text-gray-500">{row.description}</p>}
              </div>
            ),
          },
          {
            key: 'dates',
            label: 'Period',
            render: (row) => (
              <span className="text-xs text-gray-600">
                {row.start} to {row.end}
              </span>
            ),
          },
          {
            key: 'completion',
            label: 'Org Completion',
            render: (row) => {
              const cycleReviews = reviews.filter((r) => r.period === row.name);
              const submitted = cycleReviews.filter((r) => isReviewSubmitted(r)).length;
              const pct = activeStaff.length > 0 ? Math.round((submitted / activeStaff.length) * 100) : 0;
              return (
                <div className="flex items-center gap-2">
                  <div className="w-24">
                    <ProgressBar value={pct} color="bg-green-500" />
                  </div>
                  <span className="text-xs font-medium">
                    {pct}% ({submitted}/{activeStaff.length})
                  </span>
                </div>
              );
            },
          },
          {
            key: 'departments',
            label: 'Depts Active',
            render: () => <span>{departments.length}</span>,
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => <StatusBadge status={row.status} />,
          },
          {
            key: 'action',
            label: 'Action',
            render: (row) => (
              <button
                onClick={() => onToggleCycle(row.id, row.status === 'Active' ? 'Closed' : 'Active')}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                {row.status === 'Active' ? 'Close Cycle' : 'Open Cycle'}
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}

export default ReviewCycleManagement;
