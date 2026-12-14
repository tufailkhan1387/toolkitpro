import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

/** Follows a redirect set in the admin panel: site paths in-app, full URLs by leaving the site. */
export default function SeoRedirect({ to }) {
  const isExternal = /^https?:\/\//i.test(to);

  useEffect(() => {
    if (isExternal) window.location.replace(to);
  }, [isExternal, to]);

  return isExternal ? null : <Navigate to={to} replace />;
}
