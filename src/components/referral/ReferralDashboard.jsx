import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { referralApi } from '../../lib/referralApi';
import { buildReferralUrl } from '../../lib/referralUrl';

function StatCard({ label, value, description }) {
  return (
    <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-lg shadow-indigo-100/60 transition hover:-translate-y-1 hover:shadow-xl">
      <p className="text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-5xl font-black text-[#667eea]">{value}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
    </div>
  );
}

export default function ReferralDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    referralApi.dashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  const referralLink = data?.referral
    ? buildReferralUrl(data.referral.code, data.referral.referral_url)
    : '';

  const copyUrl = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (error) return <p className="rounded-xl bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-[var(--muted)]">Loading dashboard...</p>;
  if (!data.referral) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-6 shadow">
        <h1 className="text-2xl font-black">Referral dashboard unavailable</h1>
        <p className="mt-3 text-red-600">Referral details could not be loaded. Please logout and login again.</p>
        <Link to="/referral/logout" className="mt-5 inline-block rounded-xl bg-[#667eea] px-4 py-3 font-bold text-white">
          Logout
        </Link>
      </div>
    );
  }

  const stats = data.stats || {};
  const leads = Array.isArray(data.leads) ? data.leads : [];

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#667eea] via-[#6d5dfc] to-[#764ba2] p-8 text-white shadow-xl shadow-indigo-200">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-white/75">Referral Dashboard</p>
        <h1 className="mt-3 text-4xl font-black leading-tight md:text-5xl">Welcome back, {data.referral.name}</h1>
        <p className="mt-4 max-w-2xl text-white/80">Share your referral link and track every form open and submitted lead from this dashboard.</p>

        <div className="mt-7 rounded-3xl border border-white/20 bg-white/15 p-5 backdrop-blur">
          <p className="text-sm font-bold text-white/75">Your referral URL</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <code className="break-all rounded-2xl bg-white/90 px-4 py-3 text-sm font-bold text-slate-900">{referralLink}</code>
            <button onClick={copyUrl} className="rounded-2xl bg-white px-4 py-3 text-sm font-black text-[#4f46e5] shadow-lg transition hover:-translate-y-0.5">
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <StatCard label="Form Opens" value={stats.total_form_opens || 0} description="People who opened your referral link" />
        <StatCard label="Submitted Leads" value={stats.total_leads || 0} description="Clients who completed the lead form" />
      </div>

      <section className="rounded-3xl border border-white/70 bg-white p-6 shadow-lg shadow-indigo-100/60">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#667eea]">Latest Submissions</p>
            <h2 className="text-2xl font-black">Recent Leads</h2>
          </div>
          <Link to="/referral/leads" className="rounded-xl bg-[#eef2ff] px-4 py-2 font-bold text-[#4f46e5] transition hover:bg-[#e0e7ff]">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Tools</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="bg-slate-50/80 shadow-sm">
                  <td className="rounded-l-2xl px-4 py-4 font-bold">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td className="max-w-sm">{Array.isArray(lead.tools_interested) ? lead.tools_interested.join(', ') : ''}</td>
                  <td className="rounded-r-2xl pr-4">{new Date(lead.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan="5" className="py-6 text-center text-[var(--muted)]">No leads yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
