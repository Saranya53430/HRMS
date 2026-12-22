import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/Login/LoginPage';
import { DashboardPage } from '../pages/Dashboard/DashboardPage';
import { EmployeesPage } from '../pages/Employees/EmployeesPage';
import { AttendancePage } from '../pages/Attendance/AttendancePage';
import { LeavesPage } from '../pages/Leaves/LeavesPage';
import { PayrollPage } from '../pages/Payroll/PayrollPage';
import { RecruitmentPage } from '../pages/Recruitment/RecruitmentPage';
import { PerformancePage } from '../pages/Performance/PerformancePage';
import { SettingsPage } from '../pages/Settings/SettingsPage';
import { CandidatePortalRoutes } from '../pages/Recruitment/candidatePortal/CandidatePortalRoutes';

/**
 * Central route configuration for the HRMS frontend.
 */
export function AppRoutes({ user, isAuthenticated, onLogin, onLogout }) {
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
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leaves" element={<LeavesPage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/recruitment" element={<RecruitmentPage />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route path="/settings" element={<SettingsPage user={user} />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
}
