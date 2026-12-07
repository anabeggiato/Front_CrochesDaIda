import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store/store';
import { getSession, isSessionValid } from '@/features/auth/lib/sessionStorage';

export function RequireSession() {
  const auth = useSelector((state: RootState) => state.auth);
  const location = useLocation();
  if (!auth.isAuthenticated || !isSessionValid(getSession())) {
    return <Navigate to="/login" replace state={{ from: location, expired: auth.expired }} />;
  }
  return <Outlet />;
}
