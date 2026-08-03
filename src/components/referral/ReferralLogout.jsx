import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { referralAuth } from '../../lib/referralApi';

export default function ReferralLogout() {
  useEffect(() => {
    referralAuth.clear();
  }, []);

  return <Navigate to="/referral/login" replace />;
}
