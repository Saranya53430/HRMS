import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { PerformanceTable } from '../components/PerformanceTable';
import { RatingStars } from '../components/RatingStars';
import { StatusBadge } from '../components/StatusBadge';
import { computeReviewAverage, exportToCsv, isTaskOverdue } from '../performanceUtils';

export function ManagerReports({ teamMembers, tasks, reviews, cycles }) {
  const [employeeFilter, setEmployeeFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('All');

  const rows = useMemo(() => {
    return teamMembers
      .filter((m) => employeeFilter === 'All' || m.id === employeeFilter)
      .map((member) => {
        const empTasks = tasks.filter((t) => t.employeeId === member.id);
        const completed = empTasks.filter((t) => t.status === 'Completed').length;
        const overdue = empTasks.filter((t) => isTaskOverdue(t)).length;
        const completionPct =
          empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;

        const empReview = reviews.find(
          (r) =>
            r.employeeId === member.id &&
            (periodFilter === 'All' || r.period === periodFilter)
        );
        const avgRating = empReview ? computeReviewAverage(empReview.ratings) : null;

        return {
          id: member.id,
          name: member.name,
          totalTasks: empTasks.length,
          completedTasks: completed,
          overdueTasks: overdue,
          completionPct,
          reviewStatus: empReview?.status || 'Pending',
          rating: avgRating,
        };
      });
  }, [teamMembers, tasks, reviews, employeeFilter, periodFilter]);

  function handleExport() {
    exportToCsv(
      'manager-team-performance-report.csv',
      ['Employee ID', 'Employee Name', 'Total Tasks', 'Completed Tasks', 'Completion %', 'Overdue Tasks', 'Review Status', 'Rating'],
      rows.map((r) => [
        r.id,
        r.name,
        r.totalTasks,
        r.completedTasks,
        `${r.completionPct}%`,
        r.overdueTasks,
        r.reviewStatus,
        r.rating !== null ? `${r.rating} / 5` : 'No data',
      ])
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Team Performance Report</h2>
          <p className="text-xs text-gray-500">
            Task completion, overdue items, and review summary for your assigned team only
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={!rows.length}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Team Members</option>
          {teamMembers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Review Periods</option>
          {cycles.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <PerformanceTable
        data={rows}
        emptyMessage="No team report records match the selected filters."
        columns={[
          { key: 'id', label: 'Employee ID' },
          {
            key: 'name',
            label: 'Employee Name',
            render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
          },
          {
            key: 'completionPct',
            label: 'Task Completion',
            render: (row) => (
              <span>
                {row.completionPct}% ({row.completedTasks}/{row.totalTasks})
              </span>
            ),
          },
          {
            key: 'overdueTasks',
            label: 'Overdue Tasks',
            render: (row) => (
              <span className={row.overdueTasks > 0 ? 'font-semibold text-red-600' : 'text-gray-600'}>
                {row.overdueTasks}
              </span>
            ),
          },
          {
            key: 'reviewStatus',
            label: 'Review Status',
            render: (row) => <StatusBadge status={row.reviewStatus} />,
          },
          {
            key: 'rating',
            label: 'Rating',
            render: (row) => <RatingStars rating={row.rating} />,
          },
        ]}
      />
    </div>
  );
}

export default ManagerReports;
