import { useEffect, useState } from 'react';
import {
  FiActivity,
  FiExternalLink,
  FiFile,
  FiFileText,
  FiGrid,
  FiHelpCircle,
  FiHome,
  FiInbox,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiShare2,
  FiShield,
  FiX,
} from 'react-icons/fi';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import { adminApi, adminAuth } from '../../lib/referralApi';
import { CATALOG_MANAGER_ROLES, CONTENT_MANAGER_ROLES, LEAD_MANAGER_ROLES, roleLabel, SEO_MANAGER_ROLES } from './adminRoles';
import './admin.css';

const NAV_GROUPS = [
  {
    title: 'Main',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: FiGrid }],
  },
  {
    title: 'Content',
    items: [
      { to: '/admin/pages', label: 'Pages', icon: FiFile },
      { to: '/admin/tools', label: 'Tools & Categories', icon: FiLayers, roles: CATALOG_MANAGER_ROLES },
      { to: '/admin/blog', label: 'Blog', icon: FiFileText, roles: CONTENT_MANAGER_ROLES },
      { to: '/admin/faqs', label: 'FAQs', icon: FiHelpCircle, roles: CONTENT_MANAGER_ROLES },
    ],
  },
  {
    title: 'Growth',
    items: [
      { to: '/admin/seo', label: 'SEO', icon: FiSearch, roles: SEO_MANAGER_ROLES },
      { to: '/admin/referrals', label: 'Referrals', icon: FiShare2, roles: LEAD_MANAGER_ROLES },
      { to: '/admin/leads', label: 'Leads', icon: FiInbox, roles: LEAD_MANAGER_ROLES },
    ],
  },
  {
    title: 'Administration',
    items: [
      { to: '/admin/users', label: 'Admin Users', icon: FiShield, roles: ['super_admin'] },
      { to: '/admin/audit-logs', label: 'Audit Log', icon: FiActivity, roles: ['super_admin'] },
    ],
  },
];

/** WordPress-style dark admin menu. */
function Sidebar({ groups, onNavigate }) {
  return (
    <nav className="wp-menu py-2" aria-label="Admin menu">
      {groups.map((group, index) => (
        <div key={group.title} className={index > 0 ? 'wp-menu-separator' : ''}>
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) => `wp-menu-item${isActive ? ' is-current' : ''}`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    adminApi.me()
      .then((data) => setAdmin(data.admin))
      .catch((err) => {
        if (err.status === 401) {
          adminAuth.clear();
          setSignedOut(true);
        } else {
          setError(err.message);
        }
      });
  }, []);

  if (signedOut) return <Navigate to="/admin/login" replace />;
  if (error) return <p className="m-8 rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!admin) return <p className="m-8 text-slate-500">Loading admin panel...</p>;

  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(admin.admin_role)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="wp-admin min-h-screen">
      <header className="wp-adminbar fixed inset-x-0 top-0 z-40 flex h-8 items-center justify-between px-2">
        <div className="flex h-full items-center">
          <button type="button" onClick={() => setMenuOpen(true)} className="wp-adminbar-item flex md:hidden" aria-label="Open menu">
            <FiMenu className="h-4 w-4" />
          </button>
          <Link to="/admin/dashboard" className="wp-adminbar-item flex font-semibold">
            <FiHome className="h-4 w-4" aria-hidden="true" />
            ToolkitPro
          </Link>
          <a href="/" target="_blank" rel="noreferrer" className="wp-adminbar-item flex">
            <FiExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View site</span>
          </a>
        </div>
        <div className="flex h-full items-center">
          <span className="wp-adminbar-item hidden sm:flex">
            Howdy, {admin.name}
            <span className="wp-adminbar-muted">({roleLabel(admin.admin_role)})</span>
          </span>
          <Link to="/admin/logout" className="wp-adminbar-item flex" title="Log out">
            <FiLogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Log out</span>
          </Link>
        </div>
      </header>

      <aside className="wp-sidebar fixed bottom-0 left-0 top-8 z-30 hidden w-44 overflow-y-auto md:block">
        <Sidebar groups={groups} />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
          <aside className="wp-sidebar absolute inset-y-0 left-0 w-64 overflow-y-auto pt-10">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-2 top-2 p-2 text-[#f0f0f1] hover:text-[#72aee6]"
              aria-label="Close menu"
            >
              <FiX className="h-5 w-5" />
            </button>
            <Sidebar groups={groups} onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="pt-8 md:pl-44">
        <main className="p-4 md:px-5 md:py-6">
          <Outlet context={{ admin }} />
        </main>
      </div>
    </div>
  );
}
