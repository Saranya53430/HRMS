import { useState, useMemo } from 'react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { RatingStars } from '../components/RatingStars';
import { computeDepartmentMetrics } from '../performanceUtils';

export function DepartmentPerformance({ departments, employees, reviews, cycles }) {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedPeriod, setSelectedPeriod] = useState('All');

  const computed = useMemo(
    () =>
      computeDepartmentMetrics({
        departments,
        employees,
        reviews,
        periodFilter: selectedPeriod,
      }),
    [departments, employees, reviews, selectedPeriod]
  );

  const filtered = computed.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) &&
      (selectedDept === 'All' || d.name === selectedDept)
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Department Performance</h2>
        <p className="text-xs text-gray-500">
          Monitor department employee counts, average ratings, task completion, and review status
        </p>
      </div>

      <PerformanceFilters
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search departments..."
        department={selectedDept}
        onDepartmentChange={setSelectedDept}
        departments={departments}
        period={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        cycles={cycles}
      />

      <PerformanceTable
        data={filtered}
        emptyMessage="No departments match the selected filters."
        columns={[
          {
            key: 'name',
            label: 'Department',
            render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
          },
          { key: 'totalStaff', label: 'Employees' },
          {
            key: 'avgRating',
            label: 'Average Rating',
            render: (row) => <RatingStars rating={row.avgRating} />,
          },
          {
            key: 'taskCompletion',
            label: 'Task Completion',
            render: (row) => (
              <div className="flex items-center gap-2">
                <div className="w-20">
                  <ProgressBar value={row.taskCompletion} />
                </div>
                <span className="text-xs font-medium">{row.taskCompletion}%</span>
              </div>
            ),
          },
          {
            key: 'completedReviews',
            label: 'Completed Reviews',
            render: (row) => <span className="font-medium text-green-700">{row.completedReviews}</span>,
          },
          {
            key: 'pendingReviews',
            label: 'Pending Reviews',
            render: (row) => <span className="font-medium text-amber-700">{row.pendingReviews}</span>,
          },
        ]}
      />
    </div>
  );
}

export default DepartmentPerformance;
