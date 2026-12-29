import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCandidateAuth } from './CandidateAuthContext';

export function CandidateRouteGuard() {
  const { isAuthenticated } = useCandidateAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/candidate/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
