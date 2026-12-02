import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// `role`: 'BUSINESS' restricts to business users; 'CUSTOMER' (default) keeps business users out of shopper pages.
export default function ProtectedRoute({ children, role = 'CUSTOMER' }) {
  const { isAuthenticated, isBusiness } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (role === 'BUSINESS' && !isBusiness) {
    return <Navigate to="/" replace />;
  }
  if (role === 'CUSTOMER' && isBusiness) {
    return <Navigate to="/business" replace />;
  }

  return children;
}
