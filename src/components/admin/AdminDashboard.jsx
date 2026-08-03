import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';

function StatCard({ label, value, tone }) {
  return (
    <div className="group overflow-hidden rounded-3xl border border-white/70 bg-white p-6 shadow-lg shadow-indigo-100/60 transition hover:-translate-y-1 hover:shadow-xl">
      <div className={`mb-5 h-12 w-12 rounded-2xl ${tone} shadow-sm`} />
      <p className="text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-5xl font-black text-slate-900">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.dashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-[var(--muted)]">Loading dashboard...</p>;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#667eea] via-[#6d5dfc] to-[#764ba2] p-8 text-white shadow-xl shadow-indigo-200">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-white/75">Dashboard Overview</p>
          <h2 className="mt-3 text-4xl font-black leading-tight md:text-5xl">Track referral growth and lead activity</h2>
          <p className="mt-4 max-w-2xl text-white/80">
            Monitor partners, form opens, and submitted leads from one clean admin workspace.
          </p>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard label="Total Referrals" value={data.stats.total_referrals} tone="bg-indigo-100" />
        <StatCard label="Total Leads" value={data.stats.total_leads} tone="bg-emerald-100" />
        <StatCard label="Total Form Opens" value={data.stats.total_form_opens} tone="bg-purple-100" />
      </div>

      <section className="rounded-3xl border border-white/70 bg-white p-6 shadow-lg shadow-indigo-100/60">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#667eea]">Latest Activity</p>
            <h2 className="text-2xl font-black">Recent Leads</h2>
          </div>
          <Link to="/admin/leads" className="rounded-xl bg-[#eef2ff] px-4 py-2 font-bold text-[#4f46e5] transition hover:bg-[#e0e7ff]">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Referral</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recent_leads.map((lead) => (
                <tr key={lead.id} className="bg-slate-50/80 shadow-sm">
                  <td className="rounded-l-2xl px-4 py-4 font-bold">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">{lead.referral_name} ({lead.referral_code})</span></td>
                  <td className="rounded-r-2xl pr-4">{new Date(lead.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {data.recent_leads.length === 0 && (
                <tr><td colSpan="5" className="py-6 text-center text-[var(--muted)]">No leads yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
