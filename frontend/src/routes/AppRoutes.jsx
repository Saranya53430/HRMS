import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/Login/LoginPage';
import { DashboardPage } from '../pages/Dashboard/DashboardPage';
import { AdminDashboard } from '../pages/Dashboard/AdminDashboard';
import { ManagerDashboard } from '../pages/Dashboard/ManagerDashboard';
import { EmployeesPage } from '../pages/Employees/EmployeesPage';
import { AttendancePage } from '../pages/Attendance/AttendancePage';
import { LeavesPage } from '../pages/Leaves/LeavesPage';
import { PayrollPage } from '../pages/Payroll/PayrollPage';
import  AdminPayroll  from '../pages/Payroll/Admin/AdminPayroll';
import  HRPayroll  from '../pages/Payroll/HR/HRPayroll';
import  ManagerPayroll  from '../pages/Payroll/Manager/ManagerPayroll';
import { RecruitmentPage } from '../pages/Recruitment/RecruitmentPage';
import { PerformancePage } from '../pages/Performance/PerformancePage';
import { SettingsPage } from '../pages/Settings/SettingsPage';
import { CandidatePortalRoutes } from '../pages/Recruitment/candidatePortal/CandidatePortalRoutes';
import { ROLES, normalizeRole } from '../utils/roles';

/**
 * Central route configuration for the HRMS frontend.
 */
export function AppRoutes({ user, isAuthenticated, onLogin, onLogout }) {
  const role = normalizeRole(user?.role);

  const renderDashboard = () => {
    if (role === ROLES.ADMIN) return <AdminDashboard />;
    if (role === ROLES.MANAGER) return <ManagerDashboard />;
    return <DashboardPage />;
  };

  return (
    <Routes>
      <Route path="/candidate/*" element={<CandidatePortalRoutes />} />

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLogin={onLogin} />
          )
        }
      />

      <Route
        element={
          isAuthenticated ? (
            <DashboardLayout user={user} onLogout={onLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="/dashboard" element={renderDashboard()} />
        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leaves" element={<LeavesPage user={user} />} />
        <Route
          path="/payroll"
element={role === ROLES.ADMIN ? <AdminPayroll /> : role === ROLES.HR ? <PayrollPage /> : role === ROLES.MANAGER ? <ManagerPayroll /> : <payrollPage />}         
/>
        <Route path="/recruitment" element={<RecruitmentPage />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route
          path="/settings"
          element={role === ROLES.MANAGER ? <Navigate to="/dashboard" replace /> : <SettingsPage user={user} />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
}
