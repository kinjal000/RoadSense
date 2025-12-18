import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Protected Route - redirects to login if not authenticated
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();

  // Show spinner while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-none"></div>
      </div>
    );
  }

  // Redirect to login if no user
  if (!user) return <Navigate to="/login" replace />;

  // Redirect non-admins from admin-only routes
  if (adminOnly && !isAdmin()) return <Navigate to="/map" replace />;

  return children;
}

export default ProtectedRoute;
