const STATUS_STYLES = {
  Active: 'bg-green-50 text-green-700',
  Closed: 'bg-gray-100 text-gray-600',
  Completed: 'bg-green-50 text-green-700',
  Submitted: 'bg-blue-50 text-blue-700',
  Pending: 'bg-amber-50 text-amber-700',
  Draft: 'bg-gray-100 text-gray-700',
  'Awaiting Manager': 'bg-purple-50 text-purple-700',
  'Not Started': 'bg-gray-100 text-gray-600',
  'In Progress': 'bg-blue-50 text-blue-700',
  'In Review': 'bg-purple-50 text-purple-700',
  Overdue: 'bg-red-50 text-red-700',
  'On Track': 'bg-green-50 text-green-700',
  'At Risk': 'bg-amber-50 text-amber-700',
  Delayed: 'bg-red-50 text-red-700',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
