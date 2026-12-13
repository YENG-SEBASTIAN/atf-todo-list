import { Navigate, Outlet, useLocation } from 'react-router';

import PageLoader from '../components/common/PageLoader';
import { useAuth } from '../hooks/useAuth';

export default function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  if (status === 'loading') return <PageLoader />;
  if (status === 'authenticated') return <Navigate to={from} replace />;
  return <Outlet />;
}
