import { useMemo } from 'react';
import { TrendingUp, CheckCircle2, ClipboardList, Users } from 'lucide-react';
import { PerformanceCard } from '../components/PerformanceCard';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { RatingStars } from '../components/RatingStars';
import { computeDepartmentMetrics, computeOverviewMetrics } from '../performanceUtils';

export function OrganisationPerformance({ departments, employees, reviews, cycles, projects, trends = [] }) {
  const metrics = useMemo(
    () => computeOverviewMetrics({ employees, reviews, cycles, projects }),
    [employees, reviews, cycles, projects]
  );

  const deptMetrics = useMemo(
    () => computeDepartmentMetrics({ departments, employees, reviews, periodFilter: 'All' }),
    [departments, employees, reviews]
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Organisation Performance</h2>
        <p className="text-xs text-gray-500">
          Organisation-wide performance statistics, completion metrics, and quarterly trends
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PerformanceCard
          title="Organisation Avg Rating"
          value={metrics.avgRating !== null ? `${metrics.avgRating} / 5` : 'No data'}
          subtitle={`${metrics.submittedCount} submitted`}
          icon={TrendingUp}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <PerformanceCard
          title="Overall Task Completion"
          value={`${metrics.taskCompletionRate}%`}
          subtitle="All active staff"
          icon={CheckCircle2}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <PerformanceCard
          title="Review Completion Rate"
          value={`${metrics.reviewCompletionPct}%`}
          subtitle={`${metrics.completedCount} completed · ${metrics.pendingCount} pending`}
          icon={ClipboardList}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <PerformanceCard
          title="Active Workforce"
          value={`${employees.filter((e) => e.active !== false).length}`}
          subtitle={`${departments.length} departments`}
          icon={Users}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-1 text-base font-bold text-gray-900">Organisation Performance Trends</h3>
        <p className="mb-4 text-xs text-gray-500">
          Quarterly progression of average ratings, task completion, and review completion
        </p>
        <PerformanceTable
          data={trends}
          emptyMessage="No historical trend data available."
          columns={[
            {
              key: 'period',
              label: 'Period',
              render: (row) => <span className="font-semibold text-gray-900">{row.period}</span>,
            },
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
                  <div className="w-24">
                    <ProgressBar value={row.taskCompletion} color="bg-blue-500" />
                  </div>
                  <span className="text-xs font-medium">{row.taskCompletion}%</span>
                </div>
              ),
            },
            {
              key: 'reviewCompletion',
              label: 'Review Completion',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <div className="w-24">
                    <ProgressBar value={row.reviewCompletion} color="bg-green-500" />
                  </div>
                  <span className="text-xs font-medium">{row.reviewCompletion}%</span>
                </div>
              ),
            },
          ]}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-base font-bold text-gray-900">All Departments Snapshot</h3>
        <PerformanceTable
          data={deptMetrics}
          columns={[
            {
              key: 'name',
              label: 'Department',
              render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
            },
            { key: 'totalStaff', label: 'Staff' },
            {
              key: 'avgRating',
              label: 'Avg Rating',
              render: (row) => <RatingStars rating={row.avgRating} />,
            },
            {
              key: 'taskCompletion',
              label: 'Task Completion',
              render: (row) => `${row.taskCompletion}%`,
            },
            { key: 'completedReviews', label: 'Completed Reviews' },
            { key: 'pendingReviews', label: 'Pending Reviews' },
          ]}
        />
      </div>
    </div>
  );
}

export default OrganisationPerformance;
