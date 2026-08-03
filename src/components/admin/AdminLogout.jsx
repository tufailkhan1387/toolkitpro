import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { adminAuth } from '../../lib/referralApi';

export default function AdminLogout() {
  useEffect(() => {
    adminAuth.clear();
  }, []);

  return <Navigate to="/admin/login" replace />;
}
