import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps protected routes.
 * - If not authenticated → redirect to /newsroom/login
 * - If `roles` provided → redirect to / if user role not in list
 */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    // Avoid flash of redirect while session is being restored from cookie
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)]">
        <span className="text-sm text-gray-400 animate-pulse">Loading Newsroom…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/newsroom/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
