import { ModuleStarterPage } from '../../components/common';

const ATTENDANCE_SECTIONS = [
  {
    title: 'Attendance Overview',
    description: 'High-level daily and monthly attendance metrics across teams and shifts.',
  },
  {
    title: 'Check-in / Check-out',
    description: 'Employee daily punch-in and punch-out interface with timestamp tracking.',
  },
  {
    title: 'Daily Attendance',
    description: 'Day-wise attendance log showing present, absent, late, and half-day statuses.',
  },
  {
    title: 'Attendance History',
    description: 'Calendar and tabular lookup of historical attendance records per employee.',
  },
  {
    title: 'Attendance Reports',
    description: 'Monthly summary and exportable attendance reports for HR and payroll review.',
  },
];

/**
 * Starter page for the Attendance Management module.
 * Assigned developer: Alisha
 */
export function AttendancePage() {
  return (
    <ModuleStarterPage
      title="Attendance Management"
      description="Track employee daily check-ins, attendance logs, work hours, and monthly reports."
      developer="Alisha"
      branchName="feature/attendance-management"
      sections={ATTENDANCE_SECTIONS}
    />
  );
}
