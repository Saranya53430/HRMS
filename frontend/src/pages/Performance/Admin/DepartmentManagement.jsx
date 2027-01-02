import { useMemo, useState } from 'react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { PerformanceChart } from '../components/PerformanceChart';
import { ProgressBar } from '../components/ProgressBar';
import { RatingStars } from '../components/RatingStars';
import { computeDepartmentMetrics } from '../performanceUtils';

export function DepartmentManagement({ departments, employees, reviews, cycles }) {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [period, setPeriod] = useState('All');

  const computed = useMemo(
    () =>
      computeDepartmentMetrics({
        departments,
        employees,
        reviews,
        periodFilter: period,
      }),
    [departments, employees, reviews, period]
  );

  const filtered = computed.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) &&
      (selectedDept === 'All' || d.name === selectedDept)
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Department Performance Monitoring</h2>
        <p className="text-xs text-gray-500">
          Compare department ratings, employee counts, task completion, and review statistics across the organisation
        </p>
      </div>

      <PerformanceFilters
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search departments..."
        department={selectedDept}
        onDepartmentChange={setSelectedDept}
        departments={departments}
        period={period}
        onPeriodChange={setPeriod}
        cycles={cycles}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <PerformanceChart
          title="Department Rating Comparison"
          description="Average rating out of 5 (submitted reviews only)"
          items={filtered.map((d) => ({
            key: d.name,
            label: d.name,
            valueLabel: d.avgRating !== null ? `${d.avgRating} / 5` : 'No data',
            percentage: d.avgRating !== null ? d.avgRating * 20 : 0,
            color: 'bg-indigo-600',
          }))}
        />

        <PerformanceChart
          title="Department Task Completion Comparison"
          description="Average task completion percentage by department"
          items={filtered.map((d) => ({
            key: d.name,
            label: d.name,
            valueLabel: `${d.taskCompletion}%`,
            percentage: d.taskCompletion,
            color: 'bg-blue-600',
          }))}
        />
      </div>

      <PerformanceTable
        data={filtered}
        emptyMessage="No departments match the current filters."
        columns={[
          {
            key: 'name',
            label: 'Department',
            render: (row) => (
              <div>
                <p className="font-semibold text-gray-900">{row.name}</p>
                <p className="text-xs text-gray-400">Head: {row.head || 'Assigned'}</p>
              </div>
            ),
          },
          { key: 'totalStaff', label: 'Employees' },
          {
            key: 'avgRating',
            label: 'Avg Rating',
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
            label: 'Completed',
            render: (row) => <span className="font-medium text-green-700">{row.completedReviews}</span>,
          },
          {
            key: 'pendingReviews',
            label: 'Pending',
            render: (row) => <span className="font-medium text-amber-700">{row.pendingReviews}</span>,
          },
        ]}
      />
    </div>
  );
}

export default DepartmentManagement;
