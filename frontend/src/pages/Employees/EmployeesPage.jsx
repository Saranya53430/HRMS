import { ModuleStarterPage } from '../../components/common';

const EMPLOYEE_SECTIONS = [
  {
    title: 'Employee List',
    description: 'Searchable, filterable directory of organization employees with status and department views.',
  },
  {
    title: 'Add Employee',
    description: 'Onboarding form to capture personal, contact, job role, and department assignment details.',
  },
  {
    title: 'Employee Details',
    description: 'Detailed employee profile view showing employment history, reporting line, and documents.',
  },
  {
    title: 'Departments',
    description: 'Manage organizational departments, department heads, and team groupings.',
  },
  {
    title: 'Designations',
    description: 'Maintain job titles, grades, and role classifications across departments.',
  },
];

/**
 * Starter page for the Employee Management module.
 * Assigned developer: Aswanth
 */
export function EmployeesPage() {
  return (
    <ModuleStarterPage
      title="Employee Management"
      description="Manage employee profiles, onboarding records, departments, and designations."
      developer="Aswanth"
      branchName="feature/employee-management"
      sections={EMPLOYEE_SECTIONS}
    />
  );
}
