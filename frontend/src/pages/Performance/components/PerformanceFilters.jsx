import { Search } from 'lucide-react';

export function PerformanceFilters({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  department,
  onDepartmentChange,
  departments = [],
  period,
  onPeriodChange,
  cycles = [],
  status,
  onStatusChange,
  statusOptions = [],
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {typeof onSearchChange === 'function' && (
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={17} />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      )}

      {typeof onDepartmentChange === 'function' && (
        <select
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      )}

      {typeof onPeriodChange === 'function' && (
        <select
          value={period}
          onChange={(e) => onPeriodChange(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Review Periods</option>
          {cycles.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      )}

      {typeof onStatusChange === 'function' && statusOptions.length > 0 && (
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          {statusOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt === 'All' ? 'All Statuses' : opt}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

export default PerformanceFilters;
