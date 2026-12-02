import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { USER_ROLES } from '../../constants/apiEndpoints';
import { useAuthStore } from '../../store/useAuthStore';

export function ProtectedRoute({ allowedRoles = [USER_ROLES.LABORAN] }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
