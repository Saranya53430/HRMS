import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarOff,
  Wallet,
  Briefcase,
  TrendingUp,
  Settings,
  Building2,
  X,
} from 'lucide-react';
import { cn } from '../../utils/formatters';

export const SIDEBAR_NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Employee Management', to: '/employees', icon: Users },
  { label: 'Attendance Management', to: '/attendance', icon: CalendarCheck },
  { label: 'Leave Management', to: '/leaves', icon: CalendarOff },
  { label: 'Payroll Management', to: '/payroll', icon: Wallet },
  { label: 'Recruitment Management', to: '/recruitment', icon: Briefcase },
  { label: 'Performance Management', to: '/performance', icon: TrendingUp },
  { label: 'Settings', to: '/settings', icon: Settings },
];

/**
 * Responsive navigation sidebar for the HRMS dashboard layout.
 */
export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Sidebar Navigation"
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <NavLink to="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">HRMS Portal</span>
              <span className="block text-[11px] font-medium text-slate-500">Starter Workspace</span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Modules
          </p>
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer note */}
        <div className="border-t border-slate-200 px-4 py-3">
          <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            <p className="font-semibold text-slate-700">MCA Final Year Project</p>
            <p className="mt-0.5">Starter Template v0.1</p>
          </div>
        </div>
      </aside>
    </>
  );
}
