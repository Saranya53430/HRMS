import { useMemo } from 'react';
import { PerformanceTable } from '../components/PerformanceTable';
import { ProgressBar } from '../components/ProgressBar';
import { StatusBadge } from '../components/StatusBadge';
import { computeManagerProjects } from '../performanceUtils';

export function ManagerProjects({ projects, tasks }) {
  const computedProjects = useMemo(
    () => computeManagerProjects(projects, tasks),
    [projects, tasks]
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Team Projects</h2>
        <p className="text-xs text-gray-500">
          Progress is calculated automatically from the average progress of each project&apos;s tasks
        </p>
      </div>

      <PerformanceTable
        data={computedProjects}
        emptyMessage="No projects assigned to your team."
        columns={[
          {
            key: 'name',
            label: 'Project Name',
            render: (row) => <span className="font-semibold text-gray-900">{row.name}</span>,
          },
          { key: 'taskCount', label: 'Total Tasks' },
          { key: 'completedTasks', label: 'Completed' },
          {
            key: 'progress',
            label: 'Overall Progress',
            render: (row) => {
              const color =
                row.computedStatus === 'Delayed'
                  ? 'bg-red-500'
                  : row.computedStatus === 'At Risk'
                    ? 'bg-amber-500'
                    : 'bg-green-500';
              return (
                <div className="flex items-center gap-2">
                  <div className="w-28">
                    <ProgressBar value={row.progress} color={color} />
                  </div>
                  <span className="text-xs font-semibold">{row.progress}%</span>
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
    </div>
  );
}

export default ManagerProjects;
