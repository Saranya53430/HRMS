import { useMemo } from 'react';
import { Star, ListTodo, ClipboardCheck, FolderKanban } from 'lucide-react';
import { PerformanceCard } from '../components/PerformanceCard';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { RatingStars } from '../components/RatingStars';
import { StatusBadge } from '../components/StatusBadge';
import { PerformanceChart } from '../components/PerformanceChart';
import {
  calculateRatingDistribution,
  computeDepartmentMetrics,
  computeOverviewMetrics,
} from '../performanceUtils';

export function HRDashboard({ departments, employees, reviews, cycles, projects }) {
  const metrics = useMemo(
    () => computeOverviewMetrics({ employees, reviews, cycles, projects }),
    [employees, reviews, cycles, projects]
  );

  const deptMetrics = useMemo(
    () =>
      computeDepartmentMetrics({
        departments,
        employees,
        reviews,
        periodFilter: metrics.activeCycle ? metrics.activeCycle.name : 'All',
      }),
    [departments, employees, reviews, metrics.activeCycle]
  );

  const ratingDist = useMemo(
    () => calculateRatingDistribution(metrics.periodReviews),
    [metrics.periodReviews]
  );

  const employeeRows = useMemo(
    () =>
      employees.slice(0, 6).map((emp) => {
        const rev = metrics.periodReviews.find((r) => r.employeeId === emp.id);
        return {
          ...emp,
          rating: rev?.rating ?? null,
          reviewStatus: rev?.status || 'Pending',
        };
      }),
    [employees, metrics.periodReviews]
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PerformanceCard
          title="Average Performance Rating"
          value={metrics.avgRating !== null ? `${metrics.avgRating} / 5` : 'No data'}
          subtitle={`${metrics.submittedCount} submitted reviews`}
          icon={Star}
          iconColor="text-amber-500"
          iconBg="bg-amber-50"
        />
        <PerformanceCard
          title="Task Completion Rate"
          value={`${metrics.taskCompletionRate}%`}
          subtitle={metrics.activeCycle ? metrics.activeCycle.name : 'Current Quarter'}
          icon={ListTodo}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <PerformanceCard
          title="Reviews Completed"
          value={`${metrics.completedCount} / ${metrics.totalExpectedReviews}`}
          subtitle={`${metrics.reviewCompletionPct}% completed`}
          icon={ClipboardCheck}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <PerformanceCard
          title="Active Projects"
          value={`${metrics.totalProjects}`}
          subtitle={`${metrics.atRiskProjects} at risk · ${metrics.delayedProjects} delayed`}
          icon={FolderKanban}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <PerformanceChart
          title="Department Performance Summary"
          description="Task completion and ratings across departments"
          items={deptMetrics.map((d) => ({
            key: d.name,
            label: `${d.name} (${d.totalStaff} staff)`,
            valueLabel: d.avgRating !== null ? `${d.avgRating}/5 · ${d.taskCompletion}% tasks` : `No data · ${d.taskCompletion}% tasks`,
            percentage: d.taskCompletion,
            color: 'bg-indigo-500',
          }))}
        />

        <PerformanceChart
          title="Performance Rating Distribution"
          description={`Based on ${ratingDist.total} submitted reviews`}
          emptyMessage="No submitted reviews available."
          items={
            ratingDist.total === 0
              ? []
              : ratingDist.buckets.map((b) => ({
                  key: b.key,
                  label: b.label,
                  valueLabel: `${b.count} reviews (${b.percentage}%)`,
                  percentage: b.percentage,
                  color: b.color,
                }))
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="text-base font-bold text-gray-900">Current Review Cycle Progress</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {metrics.activeCycle ? metrics.activeCycle.name : 'No active cycle'}
          </p>
          <div className="mt-4 mb-2 flex justify-between text-sm">
            <span className="text-gray-500">Completion</span>
            <span className="font-bold text-gray-900">{metrics.reviewCompletionPct}%</span>
          </div>
          <ProgressBar value={metrics.reviewCompletionPct} color="bg-green-500" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-green-50 p-2.5">
              <p className="text-xs text-gray-500">Completed</p>
              <p className="text-base font-bold text-green-700">{metrics.completedCount}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2.5">
              <p className="text-xs text-gray-500">Pending</p>
              <p className="text-base font-bold text-amber-700">{metrics.pendingCount}</p>
            </div>
          </div>
        </div>

        <PerformanceChart
          title="Pending Reviews by Department"
          description="Active employees awaiting review completion"
          items={deptMetrics.map((d) => ({
            key: d.name,
            label: d.name,
            valueLabel: `${d.pendingReviews} pending`,
            percentage: d.totalStaff > 0 ? Math.round((d.pendingReviews / d.totalStaff) * 100) : 0,
            color: 'bg-amber-500',
          }))}
        />

        <PerformanceChart
          title="Project Status Overview"
          description="Current health of active projects"
          items={[
            {
              key: 'on-track',
              label: 'On Track',
              valueLabel: `${metrics.onTrackProjects} projects`,
              percentage: metrics.totalProjects ? (metrics.onTrackProjects / metrics.totalProjects) * 100 : 0,
              color: 'bg-green-500',
            },
            {
              key: 'at-risk',
              label: 'At Risk',
              valueLabel: `${metrics.atRiskProjects} projects`,
              percentage: metrics.totalProjects ? (metrics.atRiskProjects / metrics.totalProjects) * 100 : 0,
              color: 'bg-amber-500',
            },
            {
              key: 'delayed',
              label: 'Delayed',
              valueLabel: `${metrics.delayedProjects} projects`,
              percentage: metrics.totalProjects ? (metrics.delayedProjects / metrics.totalProjects) * 100 : 0,
              color: 'bg-red-500',
            },
          ]}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3">
          <h3 className="text-base font-bold text-gray-900">Employee Performance Overview</h3>
          <p className="text-xs text-gray-500">Recent employee ratings, task completion, and review status</p>
        </div>
        <PerformanceTable
          data={employeeRows}
          columns={[
            {
              key: 'name',
              label: 'Employee',
              render: (row) => (
                <div>
                  <p className="font-semibold text-gray-800">{row.name}</p>
                  <p className="text-xs text-gray-400">{row.id}</p>
                </div>
              ),
            },
            { key: 'department', label: 'Department' },
            { key: 'rating', label: 'Rating', render: (row) => <RatingStars rating={row.rating} /> },
            {
              key: 'completion',
              label: 'Task Completion',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <div className="w-20">
                    <ProgressBar value={row.completion} />
                  </div>
                  <span className="text-xs font-medium">{row.completion}%</span>
                </div>
              ),
            },
            {
              key: 'reviewStatus',
              label: 'Review Status',
              render: (row) => <StatusBadge status={row.reviewStatus} />,
            },
          ]}
        />
      </div>
    </div>
  );
}

export default HRDashboard;
