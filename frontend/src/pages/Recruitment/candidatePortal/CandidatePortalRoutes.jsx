import { Navigate, Route, Routes } from 'react-router-dom';
import { CandidatePortalLayout } from './CandidatePortalLayout';
import { CandidateAuthProvider } from './auth/CandidateAuthContext';
import { CandidateRouteGuard } from './auth/CandidateRouteGuard';
import { ApplicationFormPage } from './pages/ApplicationFormPage';
import { ApplicationsPage, ApplicationDetailPage } from './pages/ApplicationsPages';
import { CandidateDashboardPage } from './pages/DashboardPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { CandidateLoginPage, CandidateRegisterPage } from './pages/CandidateAuthPages';
import { JobDetailPage } from './pages/JobDetailPage';
import { JobsPage } from './pages/JobsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { CandidateProfilePage } from './pages/ProfilePage';

export function CandidatePortalRoutes() {
  return (
    <CandidateAuthProvider>
      <Routes>
        <Route element={<CandidatePortalLayout />}>
          <Route index element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailPage />} />
          <Route path="register" element={<CandidateRegisterPage />} />
          <Route path="login" element={<CandidateLoginPage />} />

          <Route element={<CandidateRouteGuard />}>
            <Route path="dashboard" element={<CandidateDashboardPage />} />
            <Route path="profile" element={<CandidateProfilePage />} />
            <Route path="jobs/:id/apply" element={<ApplicationFormPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="applications/:id" element={<ApplicationDetailPage />} />
            <Route path="interviews" element={<InterviewsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/candidate" replace />} />
        </Route>
      </Routes>
    </CandidateAuthProvider>
  );
}
