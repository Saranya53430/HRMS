import { useState } from 'react';
import { Download } from 'lucide-react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import {
  calculateRatingDistribution,
  computeDepartmentMetrics,
  computeOverviewMetrics,
  exportToCsv,
  isReviewSubmitted,
} from '../performanceUtils';

const ADMIN_REPORT_TYPES = [
  { id: 'organisation', label: 'Organisation-wide Report' },
  { id: 'department', label: 'Department-wise Report' },
  { id: 'cycle', label: 'Review-cycle Report' },
  { id: 'rating', label: 'Performance Rating Report' },
];

export function PerformanceReports({ departments, employees, reviews, cycles, projects }) {
  const [reportType, setReportType] = useState('organisation');
  const [department, setDepartment] = useState('All');
  const [period, setPeriod] = useState('All');

  const filteredEmployees = employees.filter(
    (e) => e.active !== false && (department === 'All' || e.department === department)
  );
  const filteredReviews = reviews.filter(
    (r) =>
      (department === 'All' || r.department === department) &&
      (period === 'All' || r.period === period)
  );

  const deptRows = computeDepartmentMetrics({
    departments: department === 'All' ? departments : departments.filter((d) => d.name === department),
    employees,
    reviews,
    periodFilter: period,
  });

  const orgMetrics = computeOverviewMetrics({
    employees: filteredEmployees,
    reviews: filteredReviews,
    cycles,
    projects: department === 'All' ? projects : projects.filter((p) => p.department === department),
  });

  const ratingDist = calculateRatingDistribution(filteredReviews);

  function buildReport() {
    switch (reportType) {
      case 'organisation':
        return {
          filename: 'admin-organisation-performance-report.csv',
          columns: [
            { key: 'metric', label: 'Metric' },
            { key: 'value', label: 'Value' },
            { key: 'scope', label: 'Scope' },
          ],
          rows: [
            { id: 'm1', metric: 'Active Employees', value: filteredEmployees.length, scope: department },
            { id: 'm2', metric: 'Organisation Avg Rating', value: orgMetrics.avgRating !== null ? `${orgMetrics.avgRating} / 5` : 'No data', scope: period },
            { id: 'm3', metric: 'Task Completion Rate', value: `${orgMetrics.taskCompletionRate}%`, scope: department },
            { id: 'm4', metric: 'Completed Reviews', value: orgMetrics.completedCount, scope: period },
            { id: 'm5', metric: 'Pending Reviews', value: orgMetrics.pendingCount, scope: period },
            { id: 'm6', metric: 'Active Projects', value: orgMetrics.totalProjects, scope: department },
          ],
        };
      case 'department':
        return {
          filename: 'admin-department-performance-report.csv',
          columns: [
            { key: 'name', label: 'Department' },
            { key: 'totalStaff', label: 'Total Staff' },
            { key: 'ratingLabel', label: 'Avg Rating' },
            { key: 'taskLabel', label: 'Task Completion' },
            { key: 'completedReviews', label: 'Completed Reviews' },
            { key: 'pendingReviews', label: 'Pending Reviews' },
          ],
          rows: deptRows.map((d) => ({
            ...d,
            ratingLabel: d.avgRating !== null ? `${d.avgRating} / 5` : 'No data',
            taskLabel: `${d.taskCompletion}%`,
          })),
        };
      case 'cycle':
        return {
          filename: 'admin-review-cycle-report.csv',
          columns: [
            { key: 'name', label: 'Cycle Name' },
            { key: 'dates', label: 'Dates' },
            { key: 'status', label: 'Status' },
            { key: 'submitted', label: 'Submitted Reviews' },
            { key: 'completionPct', label: 'Completion Rate' },
          ],
          rows: cycles.map((c) => {
            const cReviews = reviews.filter(
              (r) => r.period === c.name && (department === 'All' || r.department === department)
            );
            const submitted = cReviews.filter((r) => isReviewSubmitted(r)).length;
            const pct = filteredEmployees.length > 0 ? Math.round((submitted / filteredEmployees.length) * 100) : 0;
            return {
              id: c.id,
              name: c.name,
              dates: `${c.start} to ${c.end}`,
              status: c.status,
              submitted,
              completionPct: `${pct}%`,
            };
          }),
        };
      case 'rating':
        return {
          filename: 'admin-performance-rating-report.csv',
          columns: [
            { key: 'label', label: 'Rating Band' },
            { key: 'count', label: 'Submitted Reviews' },
            { key: 'pctLabel', label: 'Share' },
          ],
          rows: ratingDist.buckets.map((b) => ({
            id: b.key,
            label: b.label,
            count: b.count,
            pctLabel: `${b.percentage}%`,
          })),
        };
      default:
        return { filename: 'report.csv', columns: [], rows: [] };
    }
  }

  const report = buildReport();

  function handleExport() {
    exportToCsv(
      report.filename,
      report.columns.map((c) => c.label),
      report.rows.map((r) => report.columns.map((c) => r[c.key]))
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Admin Organisation Reports</h2>
          <p className="text-xs text-gray-500">
            Generate organisation-wide, department-wise, review-cycle, and rating distribution reports
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={!report.rows.length}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {ADMIN_REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            onClick={() => setReportType(rt.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              reportType === rt.id
                ? 'bg-indigo-600 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      <PerformanceFilters
        department={department}
        onDepartmentChange={setDepartment}
        departments={departments}
        period={period}
        onPeriodChange={setPeriod}
        cycles={cycles}
      />

      <PerformanceTable
        data={report.rows}
        columns={report.columns}
        emptyMessage="No report data matches the selected filters."
      />
    </div>
  );
}

export default PerformanceReports;
