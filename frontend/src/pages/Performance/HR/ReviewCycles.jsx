import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { isReviewSubmitted, validateReviewCycle } from '../performanceUtils';

export function ReviewCycles({ cycles, employees, reviews, onCreateCycle, onToggleCycle }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const activeStaffCount = employees.filter((e) => e.active !== false).length;

  async function handleSubmit(e) {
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
        scope: 'HR Permitted',
      });
      setName('');
      setStart('');
      setEnd('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      setError(err?.message || 'Failed to create review period.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">HR Review Cycles</h2>
          <p className="text-xs text-gray-500">
            Create permitted review periods, open or close cycles, and track review completion
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700"
        >
          <Plus size={16} /> Create Review Period
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="mb-3 flex justify-between">
            <h3 className="font-semibold text-gray-900">Create Review Period</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Review period name"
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
              placeholder="Review period description and guidelines..."
              className="rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500 md:col-span-3"
            />
            {error && <p className="text-sm text-red-600 md:col-span-3">{error}</p>}
            <button
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 md:col-span-3"
            >
              {saving ? 'Saving...' : 'Save Review Period'}
            </button>
          </form>
        </div>
      )}

      <PerformanceTable
        data={cycles}
        emptyMessage="No review cycles available."
        columns={[
          {
            key: 'name',
            label: 'Review Period',
            render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">{row.name}</p>
                {row.description && <p className="text-xs text-gray-500">{row.description}</p>}
              </div>
            ),
          },
          { key: 'start', label: 'Start Date' },
          { key: 'end', label: 'End Date' },
          {
            key: 'progress',
            label: 'Completion',
            render: (row) => {
              const cycleReviews = reviews.filter((r) => r.period === row.name);
              const completed = cycleReviews.filter((r) => isReviewSubmitted(r)).length;
              const pct = activeStaffCount > 0 ? Math.round((completed / activeStaffCount) * 100) : 0;
              return (
                <div className="flex items-center gap-2">
                  <div className="w-20">
                    <ProgressBar value={pct} color="bg-green-500" />
                  </div>
                  <span className="text-xs font-medium">{pct}%</span>
                </div>
              );
            },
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
                {row.status === 'Active' ? 'Close Period' : 'Open Period'}
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}

export default ReviewCycles;
