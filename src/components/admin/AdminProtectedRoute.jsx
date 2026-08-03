import { Navigate } from 'react-router-dom';
import { adminAuth } from '../../lib/referralApi';

export default function AdminProtectedRoute({ children }) {
  if (!adminAuth.getToken()) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
