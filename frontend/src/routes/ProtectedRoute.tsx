import { Navigate, Outlet, useLocation } from 'react-router';

import PageLoader from '../components/common/PageLoader';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <PageLoader />;
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
