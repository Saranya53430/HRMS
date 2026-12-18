import { ModuleStarterPage } from '../../components/common';

const LEAVE_SECTIONS = [
  {
    title: 'Leave Requests',
    description: 'List of submitted leave applications with status tracking and date ranges.',
  },
  {
    title: 'Apply for Leave',
    description: 'Leave application form supporting leave type, dates, duration, and reason.',
  },
  {
    title: 'Pending Approvals',
    description: 'Manager and HR review queue to approve or reject pending leave requests.',
  },
  {
    title: 'Leave Balance',
    description: 'Remaining leave quota breakdown by leave category for each employee.',
  },
  {
    title: 'Holiday Calendar',
    description: 'Organization-wide list of public holidays and scheduled non-working days.',
  },
];

/**
 * Starter page for the Leave Management module.
 * Assigned developer: Aswin
 */
export function LeavesPage() {
  return (
    <ModuleStarterPage
      title="Leave Management"
      description="Handle leave applications, approval workflows, leave balances, and the holiday calendar."
      developer="Aswin"
      branchName="feature/leave-management"
      sections={LEAVE_SECTIONS}
    />
  );
}
