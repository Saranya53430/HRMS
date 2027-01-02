import { useMemo } from 'react';
import { Star, ListTodo, ClipboardCheck, FolderKanban } from 'lucide-react';
import { PerformanceCard } from '../components/PerformanceCard';
import { PerformanceChart } from '../components/PerformanceChart';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import {
  calculateRatingDistribution,
  computeDepartmentMetrics,
  computeOverviewMetrics,
} from '../performanceUtils';

export function AdminDashboard({ departments, employees, reviews, cycles, projects }) {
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

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PerformanceCard
          title="Organisation Average Rating"
          value={metrics.avgRating !== null ? `${metrics.avgRating} / 5` : 'No data'}
          subtitle={`${metrics.submittedCount} submitted reviews`}
          icon={Star}
          iconColor="text-amber-500"
          iconBg="bg-amber-50"
        />
        <PerformanceCard
          title="Overall Task Completion"
          value={`${metrics.taskCompletionRate}%`}
          subtitle={`${employees.filter((e) => e.active !== false).length} active employees`}
          icon={ListTodo}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <PerformanceCard
          title="Total Reviews Completed"
          value={`${metrics.completedCount} / ${metrics.totalExpectedReviews}`}
          subtitle={`${metrics.reviewCompletionPct}% · ${metrics.pendingCount} pending`}
          icon={ClipboardCheck}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <PerformanceCard
          title="Active Projects"
          value={`${metrics.totalProjects}`}
          subtitle={`${metrics.onTrackProjects} on track · ${metrics.atRiskProjects} at risk · ${metrics.delayedProjects} delayed`}
          icon={FolderKanban}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="text-base font-bold text-gray-900">Organisation Performance Overview</h3>
        <p className="mt-0.5 text-xs text-gray-500">
          Cross-organisation summary across {departments.length} departments and {cycles.length} review cycles
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Departments</p>
            <p className="text-lg font-bold text-gray-900">{departments.length}</p>
          </div>
          <div className="rounded-lg bg-indigo-50 p-3">
            <p className="text-xs text-gray-500">Open Cycles</p>
            <p className="text-lg font-bold text-indigo-700">
              {cycles.filter((c) => c.status === 'Active').length}
            </p>
          </div>
          <div className="rounded-lg bg-green-50 p-3">
            <p className="text-xs text-gray-500">On-Track Projects</p>
            <p className="text-lg font-bold text-green-700">{metrics.onTrackProjects}</p>
          </div>
          <div className="rounded-lg bg-red-50 p-3">
            <p className="text-xs text-gray-500">Delayed Projects</p>
            <p className="text-lg font-bold text-red-700">{metrics.delayedProjects}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <PerformanceChart
          title="Department-wise Performance"
          description="Average rating and task completion by department"
          items={deptMetrics.map((d) => ({
            key: d.name,
            label: d.name,
            valueLabel: d.avgRating !== null ? `${d.avgRating}/5 · ${d.taskCompletion}% tasks` : `No data · ${d.taskCompletion}% tasks`,
            percentage: d.taskCompletion,
            color: 'bg-indigo-600',
          }))}
        />

        <PerformanceChart
          title="Performance Rating Distribution"
          description={`Calculated from ${ratingDist.total} submitted reviews`}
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
          <h3 className="text-base font-bold text-gray-900">Overall Review Cycle Status</h3>
          <p className="mt-0.5 text-xs text-gray-500">Active and historical review cycles</p>
          <div className="mt-3 space-y-2.5">
            {cycles.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-medium text-gray-800">{c.name}</p>
                  <p className="text-xs text-gray-400">
                    {c.start} to {c.end}
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>

        <PerformanceChart
          title="Project Performance Monitoring"
          description="Organisation-wide project health"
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

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="text-base font-bold text-gray-900">Pending Reviews Summary</h3>
          <p className="mt-0.5 text-xs text-gray-500">Outstanding reviews across departments</p>
          <div className="mt-3 space-y-3">
            {deptMetrics.map((d) => {
              const pct = d.totalStaff > 0 ? Math.round((d.pendingReviews / d.totalStaff) * 100) : 0;
              return (
                <div key={d.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-gray-700">{d.name}</span>
                    <span className="font-semibold text-amber-700">
                      {d.pendingReviews} / {d.totalStaff} pending
                    </span>
                  </div>
                  <ProgressBar value={pct} color="bg-amber-500" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
