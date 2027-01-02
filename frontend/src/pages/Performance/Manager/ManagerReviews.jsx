import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { PerformanceTable } from '../components/PerformanceTable';
import { StatusBadge } from '../components/StatusBadge';
import { RatingStars } from '../components/RatingStars';
import { computeReviewAverage } from '../performanceUtils';

const RATING_CATEGORIES = [
  { key: 'qualityOfWork', label: 'Quality of Work' },
  { key: 'productivity', label: 'Productivity' },
  { key: 'communication', label: 'Communication' },
  { key: 'teamwork', label: 'Teamwork' },
  { key: 'timeManagement', label: 'Time Management' },
];

export function ManagerReviews({ reviews, onSaveReview }) {
  const [activeReview, setActiveReview] = useState(null);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function openReview(review) {
    setActiveReview(review);
    setRatings({ ...(review.ratings || {}) });
    setComments(review.comments || '');
    setError('');
  }

  async function handleSave(submitFinal) {
    setError('');
    if (activeReview?.status === 'Submitted') {
      setError('Submitted reviews are locked and cannot be edited.');
      return;
    }

    if (submitFinal) {
      const missingRating = RATING_CATEGORIES.some(
        (cat) => !(Number(ratings[cat.key]) >= 1 && Number(ratings[cat.key]) <= 5)
      );
      if (missingRating) {
        setError('All five rating categories (1 to 5) are mandatory before submitting.');
        return;
      }
      if (!comments.trim()) {
        setError('Please provide Manager Feedback / Comments before submitting.');
        return;
      }
    }

    setSaving(true);
    try {
      const nextStatus = submitFinal ? 'Submitted' : 'Draft';
      await onSaveReview({
        ...activeReview,
        ratings,
        comments: comments.trim(),
        status: nextStatus,
        visibleToEmployee: submitFinal,
        submittedAt: submitFinal ? new Date().toISOString().slice(0, 10) : null,
      });
      setActiveReview(null);
    } catch (err) {
      setError(err?.message || 'Failed to save review.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Performance Review Queue</h2>
        <p className="text-xs text-gray-500">
          Evaluate your team across five categories. Drafts remain hidden until submitted; submitted reviews are locked.
        </p>
      </div>

      <PerformanceTable
        data={reviews}
        emptyMessage="No team reviews in queue."
        columns={[
          {
            key: 'employeeName',
            label: 'Employee Name',
            render: (row) => <span className="font-semibold text-gray-900">{row.employeeName}</span>,
          },
          { key: 'period', label: 'Review Period' },
          {
            key: 'status',
            label: 'Review Status',
            render: (row) => (
              <div className="flex items-center gap-1.5">
                <StatusBadge status={row.status} />
                {row.status === 'Submitted' && <Lock size={12} className="text-gray-400" />}
              </div>
            ),
          },
          {
            key: 'avg',
            label: 'Overall Rating',
            render: (row) => <RatingStars rating={computeReviewAverage(row.ratings)} />,
          },
          {
            key: 'action',
            label: 'Action',
            render: (row) => (
              <button
                onClick={() => openReview(row)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                {row.status === 'Submitted' ? 'View Review' : 'Write Review'}
              </button>
            ),
          },
        ]}
      />

      {activeReview && (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {activeReview.employeeName} — {activeReview.period}
              </h3>
              <p className="text-xs text-gray-500">
                {activeReview.status === 'Submitted'
                  ? 'Submitted & locked (visible to employee)'
                  : 'Drafts are private until you submit the review'}
              </p>
            </div>
            <button onClick={() => setActiveReview(null)} className="text-gray-400 hover:text-gray-700">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {RATING_CATEGORIES.map((cat) => (
              <div key={cat.key} className="rounded-lg border border-gray-200 p-3">
                <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                  {cat.label}
                </label>
                <select
                  disabled={activeReview.status === 'Submitted'}
                  value={ratings[cat.key] || ''}
                  onChange={(e) =>
                    setRatings((prev) => ({
                      ...prev,
                      [cat.key]: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm disabled:bg-gray-100"
                >
                  <option value="">Select (1–5)</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold text-gray-700">
              Manager Feedback / Comments
            </label>
            <textarea
              rows={3}
              disabled={activeReview.status === 'Submitted'}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Write constructive feedback on strengths, deliverables, and growth areas..."
              className="w-full rounded-lg border border-gray-200 p-2.5 text-sm outline-none focus:border-indigo-500 disabled:bg-gray-100"
            />
          </div>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          {activeReview.status !== 'Submitted' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                Submit Review
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ManagerReviews;
