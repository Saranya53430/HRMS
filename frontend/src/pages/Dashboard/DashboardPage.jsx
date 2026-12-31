import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CalendarClock,
  Briefcase,
  Activity,
  Server,
  RefreshCw,
} from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Button,
  Table,
  LoadingState,
  ErrorMessage,
} from '../../components/common';
import { StatCard } from '../../components/dashboard/StatCard';
import { fetchHealthStatus } from '../../services/healthService';
import { formatNumber } from '../../utils/formatters';
import { ROLES, ROLE_META } from '../../utils/roles';
import {
  DASHBOARD_SUMMARY_STATS,
  ATTENDANCE_OVERVIEW_DATA,
  LEAVE_SUMMARY_DATA,
  RECENT_ACTIVITIES_DATA,
} from './dashboardMockData';

const STAT_ICONS = {
  'total-employees': Users,
  'present-today': UserCheck,
  'pending-leaves': CalendarClock,
  'active-vacancies': Briefcase,
};

const ATTENDANCE_COLUMNS = [
  { key: 'department', header: 'Department' },
  { key: 'present', header: 'Present' },
  { key: 'absent', header: 'Absent' },
  { key: 'onLeave', header: 'On Leave' },
  {
    key: 'rate',
    header: 'Attendance Rate',
    render: (row) => <Badge tone="emerald">{row.rate}</Badge>,
  },
];

/**
 * Main HRMS Overview Dashboard.
 * Displays sample KPI data (from dashboardMockData.js) alongside a live backend
 * health-check widget so students can verify REST API connectivity.
 */
export function DashboardPage() {
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState('');

  const loadHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError('');
    try {
      const response = await fetchHealthStatus();
      setHealth(response?.data || response);
    } catch (err) {
      setHealthError(err.message || 'Backend API server is currently unreachable.');
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="HRMS Dashboard"
        description="Organization overview using sample starter data. Module teams will replace each widget with live API data."
        breadcrumbs={[{ label: 'Dashboard' }]}
        badge={
          <>
            <Badge tone={ROLE_META[ROLES.HR].tone}>{ROLE_META[ROLES.HR].badge}</Badge>
            <Badge tone="amber">Sample Data Mode</Badge>
          </>
        }
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_SUMMARY_STATS.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={formatNumber(stat.value)}
            trend={stat.trend}
            subtitle={stat.subtitle}
            accent={stat.accent}
            icon={STAT_ICONS[stat.id]}
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Attendance Overview (2 cols on large screens) */}
        <div className="lg:col-span-2">
          <Card
            title="Attendance Overview"
            subtitle="Sample department-wise attendance breakdown for today"
            action={
              <Link to="/attendance">
                <Button variant="secondary" size="sm">
                  Open Module
                </Button>
              </Link>
            }
          >
            <Table columns={ATTENDANCE_COLUMNS} data={ATTENDANCE_OVERVIEW_DATA} />
          </Card>
        </div>

        {/* Leave Request Summary */}
        <Card
          title="Leave Request Summary"
          subtitle="Sample leave status by category"
          action={
            <Link to="/leaves">
              <Button variant="secondary" size="sm">
                View Leaves
              </Button>
            </Link>
          }
        >
          <div className="space-y-3">
            {LEAVE_SUMMARY_DATA.map((item) => (
              <div
                key={item.type}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{item.type}</p>
                  <p className="text-xs text-slate-500">{item.approved} approved this quarter</p>
                </div>
                <Badge tone={item.tone}>{item.pending} pending</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Grid: Recent Activities + Live Backend Health Check */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <Card title="Recent Activities" subtitle="Sample activity stream across HRMS modules">
            <ul className="divide-y divide-slate-100">
              {RECENT_ACTIVITIES_DATA.map((activity) => (
                <li key={activity.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Activity className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{activity.title}</p>
                      <p className="text-xs text-slate-500">{activity.detail}</p>
                      <span className="mt-1 inline-block text-[11px] font-medium text-indigo-600">
                        {activity.module}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{activity.time}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Live Backend Health Check Widget */}
        <Card
          title="Backend API Status"
          subtitle="Live check via GET /api/health"
          action={
            <Button variant="ghost" size="sm" onClick={loadHealth} disabled={healthLoading}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </Button>
          }
        >
          {healthLoading && <LoadingState message="Checking Express API..." />}

          {!healthLoading && healthError && (
            <ErrorMessage
              title="API Offline"
              message={healthError}
              onRetry={loadHealth}
            />
          )}

          {!healthLoading && !healthError && health && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                <div className="flex items-center gap-2 font-semibold text-emerald-800">
                  <Server className="h-4 w-4" aria-hidden="true" />
                  <span>Express Server Connected</span>
                </div>
                <Badge tone="emerald">{health.status || 'ok'}</Badge>
              </div>
              <div className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-slate-600">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700">Environment:</span>
                  <span className="font-mono">{health.environment || 'development'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700">Database:</span>
                  <span className="font-mono">{health.database?.status || 'not configured'}</span>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
