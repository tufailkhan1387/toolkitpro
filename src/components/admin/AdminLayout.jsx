import { Link, NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', hint: 'Overview' },
  { to: '/admin/referrals', label: 'Referrals', hint: 'Accounts' },
  { to: '/admin/leads', label: 'Leads', hint: 'Submissions' },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white text-[var(--fg)]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-white/60 bg-white/85 p-6 shadow-xl shadow-indigo-100/60 backdrop-blur md:block">
        <Link to="/admin/dashboard" className="block">
          <span className="block text-2xl font-black text-[#667eea]">ToolkitPro</span>
          <span className="text-sm font-bold uppercase tracking-[0.25em] text-[var(--muted)]">Admin</span>
        </Link>
        <div className="mt-8 rounded-3xl bg-gradient-to-br from-[#667eea] to-[#764ba2] p-5 text-white shadow-lg shadow-indigo-200">
          <p className="text-sm opacity-80">Referral Suite</p>
          <p className="mt-2 text-2xl font-black leading-tight">Manage partners and leads</p>
        </div>
        <nav className="mt-8 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `group block rounded-2xl px-4 py-3 transition ${
                  isActive ? 'bg-[#eef2ff] text-[#4f46e5] shadow-sm' : 'text-[var(--muted)] hover:bg-white hover:text-[#4f46e5] hover:shadow-sm'
                }`
              }
            >
              <span className="block font-black">{item.label}</span>
              <span className="text-xs font-semibold opacity-70">{item.hint}</span>
            </NavLink>
          ))}
        </nav>
        <Link to="/admin/logout" className="absolute bottom-6 left-6 right-6 rounded-2xl px-4 py-3 font-bold text-red-500 transition hover:bg-red-50">
          Logout
        </Link>
      </aside>

      <main className="min-h-screen p-4 md:ml-72 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-lg shadow-indigo-100/60 backdrop-blur">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#667eea]">Admin Panel</p>
            <h1 className="text-2xl font-black">Referral Management</h1>
          </div>
          <div className="flex flex-wrap gap-2 md:hidden">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} className="rounded-xl bg-[#eef2ff] px-3 py-2 text-sm font-bold text-[#4f46e5]">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
