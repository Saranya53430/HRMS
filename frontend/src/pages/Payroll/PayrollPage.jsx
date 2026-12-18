import { ModuleStarterPage } from '../../components/common';

const PAYROLL_SECTIONS = [
  {
    title: 'Payroll Overview',
    description: 'Summary of monthly payroll runs, disbursement status, and total payroll cost.',
  },
  {
    title: 'Salary Structure',
    description: 'Configure base pay and salary components assigned to employees or grades.',
  },
  {
    title: 'Monthly Payroll',
    description: 'Generate and verify monthly payroll batches based on attendance and leave data.',
  },
  {
    title: 'Deductions and Allowances',
    description: 'Manage recurring allowances, tax deductions, and statutory adjustments.',
  },
  {
    title: 'Payslips',
    description: 'View, generate, and download itemized monthly payslips for employees.',
  },
];

/**
 * Starter page for the Payroll Management module.
 * Assigned developer: Navya
 */
export function PayrollPage() {
  return (
    <ModuleStarterPage
      title="Payroll Management"
      description="Manage salary structures, allowances, deductions, monthly payroll runs, and payslips."
      developer="Navya"
      branchName="feature/payroll-management"
      sections={PAYROLL_SECTIONS}
    />
  );
}
