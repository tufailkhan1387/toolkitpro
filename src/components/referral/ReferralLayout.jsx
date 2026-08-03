import { Link, NavLink, Outlet } from 'react-router-dom';

export default function ReferralLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-white text-[var(--fg)]">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/85 px-4 py-4 shadow-lg shadow-indigo-100/50 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <Link to="/referral/dashboard" className="text-2xl font-black text-[#667eea]">ToolkitPro Referral</Link>
          <nav className="flex flex-wrap gap-2">
            <NavLink
              to="/referral/dashboard"
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 font-bold transition ${isActive ? 'bg-[#eef2ff] text-[#4f46e5]' : 'text-[var(--muted)] hover:bg-[#eef2ff] hover:text-[#4f46e5]'}`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/referral/leads"
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 font-bold transition ${isActive ? 'bg-[#eef2ff] text-[#4f46e5]' : 'text-[var(--muted)] hover:bg-[#eef2ff] hover:text-[#4f46e5]'}`
              }
            >
              Leads
            </NavLink>
            <Link to="/referral/logout" className="rounded-xl px-4 py-2 font-bold text-red-500 transition hover:bg-red-50">Logout</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
