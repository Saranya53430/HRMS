import { useState } from 'react';
import { Download } from 'lucide-react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { RatingStars } from '../components/RatingStars';
import { StatusBadge } from '../components/StatusBadge';
import { exportToCsv } from '../performanceUtils';

export function PerformanceReports({ departments, employees, reviews, cycles }) {
  const [department, setDepartment] = useState('All');
  const [period, setPeriod] = useState('All');

  const filteredEmployees = employees.filter(
    (e) => e.active !== false && (department === 'All' || e.department === department)
  );

  const rows = filteredEmployees.map((emp) => {
    const rev = reviews.find(
      (r) => r.employeeId === emp.id && (period === 'All' || r.period === period)
    );
    return {
      id: emp.id,
      name: emp.name,
      department: emp.department,
      manager: emp.manager,
      completion: emp.completion,
      rating: rev?.rating ?? null,
      status: rev?.status || 'Pending',
    };
  });

  function handleExport() {
    exportToCsv(
      'hr-performance-report.csv',
      ['Employee ID', 'Employee Name', 'Department', 'Manager', 'Task Completion %', 'Rating', 'Review Status'],
      rows.map((r) => [
        r.id,
        r.name,
        r.department,
        r.manager,
        `${r.completion}%`,
        r.rating !== null ? `${r.rating} / 5` : 'No data',
        r.status,
      ])
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">HR Performance Reports</h2>
          <p className="text-xs text-gray-500">
            Filter employee performance statistics by department and review period, and export CSV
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

      <PerformanceFilters
        department={department}
        onDepartmentChange={setDepartment}
        departments={departments}
        period={period}
        onPeriodChange={setPeriod}
        cycles={cycles}
      />

      <PerformanceTable
        data={rows}
        emptyMessage="No employee performance statistics match the selected filters."
        columns={[
          { key: 'id', label: 'Employee ID' },
          {
            key: 'name',
            label: 'Employee',
            render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
          },
          { key: 'department', label: 'Department' },
          { key: 'manager', label: 'Manager' },
          {
            key: 'completion',
            label: 'Task Completion',
            render: (row) => <span>{row.completion}%</span>,
          },
          {
            key: 'rating',
            label: 'Rating',
            render: (row) => <RatingStars rating={row.rating} />,
          },
          {
            key: 'status',
            label: 'Review Status',
            render: (row) => <StatusBadge status={row.status} />,
          },
        ]}
      />
    </div>
  );
}

export default PerformanceReports;
