import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, isInitializing } = useContext(AuthContext);

  if (isInitializing) {
    return (
      <div className="loading-state" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>Checking your session...</span>
      </div>
    );
  }

  const isStaffRoute = requiredRole === 'admin' || requiredRole === 'faculty';

  if (!user || !user.role) {
    return <Navigate to={isStaffRoute ? '/admin/login' : '/login'} replace />;
  }

  const isUserStaff = user.role === 'admin' || user.role === 'faculty';

  // Allow both 'admin' and 'faculty' into routes marked requiredRole="admin"
  const hasPermission =
    !requiredRole ||
    user.role === requiredRole ||
    (requiredRole === 'admin' && isUserStaff);

  if (!hasPermission) {
    return <Navigate to={isUserStaff ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return children;
};

export default ProtectedRoute;