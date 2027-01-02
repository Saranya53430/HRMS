import { useMemo, useState } from 'react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { getProjectStatus } from '../performanceUtils';

export function ProjectOverview({ projects, departments }) {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const enriched = useMemo(
    () =>
      projects.map((p) => ({
        ...p,
        computedStatus: getProjectStatus(p),
      })),
    [projects]
  );

  const filtered = enriched.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (department === 'All' || p.department === department) &&
      (statusFilter === 'All' || p.computedStatus === statusFilter)
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Project Overview</h2>
        <p className="text-xs text-gray-500">
          Monitor project progress and identify on-track, at-risk, and delayed deliverables
        </p>
      </div>

      <PerformanceFilters
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects..."
        department={department}
        onDepartmentChange={setDepartment}
        departments={departments}
        status={statusFilter}
        onStatusChange={setStatusFilter}
        statusOptions={['All', 'On Track', 'At Risk', 'Delayed']}
      />

      <PerformanceTable
        data={filtered}
        emptyMessage="No projects match the selected filters."
        columns={[
          {
            key: 'name',
            label: 'Project Name',
            render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
          },
          { key: 'department', label: 'Department' },
          {
            key: 'progress',
            label: 'Progress',
            render: (row) => {
              const color =
                row.computedStatus === 'Delayed'
                  ? 'bg-red-500'
                  : row.computedStatus === 'At Risk'
                    ? 'bg-amber-500'
                    : 'bg-green-500';
              return (
                <div className="flex items-center gap-2">
                  <div className="w-24">
                    <ProgressBar value={row.progress} color={color} />
                  </div>
                  <span className="text-xs font-medium">{row.progress}%</span>
                </div>
              );
            },
          },
          { key: 'dueDate', label: 'Due Date' },
          {
            key: 'computedStatus',
            label: 'Status',
            render: (row) => <StatusBadge status={row.computedStatus} />,
          },
        ]}
      />
    </div>
  );
}

export default ProjectOverview;
