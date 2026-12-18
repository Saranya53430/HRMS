/**
 * Sample service demonstrating the Controller -> Service separation pattern.
 * Module developers should place business logic and database queries inside
 * dedicated service files under `backend/src/services/`.
 */
export function getStarterOverview() {
  return {
    project: 'HRMS Starter Backend',
    version: '0.1.0',
    message: 'Sample API route is working. Module endpoints can follow this pattern.',
    modules: [
      { name: 'Employee Management', branch: 'feature/employee-management', owner: 'Aswanth' },
      { name: 'Attendance Management', branch: 'feature/attendance-management', owner: 'Alisha' },
      { name: 'Leave Management', branch: 'feature/leave-management', owner: 'Aswin' },
      { name: 'Payroll Management', branch: 'feature/payroll-management', owner: 'Navya' },
      { name: 'Recruitment Management', branch: 'feature/recruitment-management', owner: 'Shyam' },
      { name: 'Performance Management', branch: 'feature/performance-management', owner: 'Suhail C' },
      { name: 'Database Integration', branch: 'feature/database-integration', owner: 'Fathima' },
    ],
  };
}
