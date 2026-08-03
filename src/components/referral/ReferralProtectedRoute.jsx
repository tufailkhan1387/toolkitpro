import { Navigate } from 'react-router-dom';
import { referralAuth } from '../../lib/referralApi';

export default function ReferralProtectedRoute({ children }) {
  if (!referralAuth.getToken()) {
    return <Navigate to="/referral/login" replace />;
  }

  return children;
}
