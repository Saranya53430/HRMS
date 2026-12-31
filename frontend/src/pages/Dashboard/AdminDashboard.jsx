import {
  Users,
  Briefcase,
  CalendarClock,
  Wallet,
  Building2,
  Activity,
} from 'lucide-react';
import { Badge, PageHeader, Card, EmptyState } from '../../components/common';
import { StatCard } from '../../components/dashboard/StatCard';

const ADMIN_STATS = [
  { id: 'total-employees', title: 'Total Employees', value: '—', icon: Users, accent: 'indigo' },
  { id: 'open-vacancies', title: 'Open Vacancies', value: '—', icon: Briefcase, accent: 'sky' },
  { id: 'pending-leaves', title: 'Pending Leaves', value: '—', icon: CalendarClock, accent: 'amber' },
  { id: 'payroll-status', title: 'Payroll Status', value: '—', icon: Wallet, accent: 'emerald' },
];

/**
 * Base Admin Dashboard template.
 */
export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="System-wide overview across all departments and modules"
        breadcrumbs={[{ label: 'Dashboard' }]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ADMIN_STATS.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            accent={stat.accent}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Department Overview"
          subtitle="Cross-department status summary"
          className="border-t-2 border-t-indigo-500"
          action={<Badge tone="indigo">System</Badge>}
        >
          <EmptyState
            icon={Building2}
            title="No department data available"
            description="Department-level metrics will appear here once connected to the API."
          />
        </Card>

        <Card
          title="Recent System Activity"
          subtitle="Latest events across HRMS modules"
          className="border-t-2 border-t-indigo-500"
          action={<Badge tone="indigo">Oversight</Badge>}
        >
          <EmptyState
            icon={Activity}
            title="No recent system activity"
            description="System-wide activity logs will appear here once available."
          />
        </Card>
      </div>
    </div>
  );
}
