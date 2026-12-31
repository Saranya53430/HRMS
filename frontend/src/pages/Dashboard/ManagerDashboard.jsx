import {
  Briefcase,
  CalendarCheck,
  CalendarOff,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { Badge, PageHeader, Card, EmptyState } from '../../components/common';

/**
 * Base Manager Dashboard template.
 */
export function ManagerDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manager Dashboard"
        description="Assigned team overview, leave approvals, and interview feedback"
        breadcrumbs={[{ label: 'Dashboard' }]}
      />

      <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Clock className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-amber-950">Pending Actions</h2>
            <p className="text-xs text-amber-800/80">
              Review assigned interviews, team attendance, leave approvals, and team performance below.
            </p>
          </div>
        </div>
        <Badge tone="amber" className="self-start sm:self-center">
          — Pending
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card
          title="Assigned Interviews"
          subtitle="View assigned candidates and submit interview feedback"
          className="border-t-2 border-t-amber-400"
          action={<Badge tone="amber">Feedback</Badge>}
        >
          <EmptyState
            icon={Briefcase}
            title="No assigned interviews"
            description="Interviews assigned to you will appear here once scheduled."
          />
        </Card>

        <Card
          title="Team Attendance"
          subtitle="Monitor daily attendance for your assigned team"
          className="border-t-2 border-t-amber-400"
          action={<Badge tone="amber">Team</Badge>}
        >
          <EmptyState
            icon={CalendarCheck}
            title="No team attendance records"
            description="Attendance updates for your assigned team will appear here."
          />
        </Card>

        <Card
          title="Leave Approvals"
          subtitle="Review and approve or reject pending team leave requests"
          className="border-t-2 border-t-amber-400"
          action={<Badge tone="amber">Approvals</Badge>}
        >
          <EmptyState
            icon={CalendarOff}
            title="No pending leave requests"
            description="Leave requests submitted by your team will appear here for review."
          />
        </Card>

        <Card
          title="Team Performance"
          subtitle="Assign tasks and record performance feedback"
          className="border-t-2 border-t-amber-400"
          action={<Badge tone="amber">Reviews</Badge>}
        >
          <EmptyState
            icon={TrendingUp}
            title="No performance reviews"
            description="Assigned team performance reviews will appear here once available."
          />
        </Card>
      </div>
    </div>
  );
}
