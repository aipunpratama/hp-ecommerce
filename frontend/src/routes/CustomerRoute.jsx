import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const CustomerRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Belum login → ke login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Admin tidak boleh akses halaman customer
  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

export default CustomerRoute;