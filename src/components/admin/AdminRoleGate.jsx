import { Navigate, Outlet, useOutletContext } from 'react-router-dom';

/** Renders nested admin routes only for the given roles; others go to the dashboard. */
export default function AdminRoleGate({ roles }) {
  const context = useOutletContext();
  if (!roles.includes(context?.admin?.admin_role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet context={context} />;
}
