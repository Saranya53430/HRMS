import { useMemo, useState } from 'react';
import { PerformanceFilters } from '../components/PerformanceFilters';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { getProjectStatus } from '../performanceUtils';

export function ProjectMonitoring({ projects, departments }) {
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

  const deptSummary = useMemo(
    () =>
      departments.map((d) => {
        const deptProjects = enriched.filter((p) => p.department === d.name);
        return {
          name: d.name,
          total: deptProjects.length,
          onTrack: deptProjects.filter((p) => p.computedStatus === 'On Track').length,
          atRisk: deptProjects.filter((p) => p.computedStatus === 'At Risk').length,
          delayed: deptProjects.filter((p) => p.computedStatus === 'Delayed').length,
        };
      }),
    [departments, enriched]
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
        <h2 className="text-lg font-bold text-gray-900">Organisation Project Monitoring</h2>
        <p className="text-xs text-gray-500">
          Monitor all organisation projects, identify delayed and at-risk initiatives, and review department statistics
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
            label: 'Project Status',
            render: (row) => <StatusBadge status={row.computedStatus} />,
          },
        ]}
      />

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-base font-bold text-gray-900">Department-wise Project Statistics</h3>
        <PerformanceTable
          data={deptSummary}
          minWidth="min-w-[550px]"
          columns={[
            {
              key: 'name',
              label: 'Department',
              render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
            },
            { key: 'total', label: 'Total Projects' },
            {
              key: 'onTrack',
              label: 'On Track',
              render: (row) => <span className="font-medium text-green-700">{row.onTrack}</span>,
            },
            {
              key: 'atRisk',
              label: 'At Risk',
              render: (row) => <span className="font-medium text-amber-700">{row.atRisk}</span>,
            },
            {
              key: 'delayed',
              label: 'Delayed',
              render: (row) => <span className="font-medium text-red-700">{row.delayed}</span>,
            },
          ]}
        />
      </div>
    </div>
  );
}

export default ProjectMonitoring;
