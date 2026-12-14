import { useEffect, useState } from 'react';
import { FiArrowRight, FiEye, FiInbox, FiPlus, FiShare2, FiTrendingUp } from 'react-icons/fi';
import { Link, useOutletContext } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { CATALOG_MANAGER_ROLES, LEAD_MANAGER_ROLES, roleLabel } from './adminRoles';

const card = 'rounded-xl border border-slate-200 bg-white shadow-sm';

function StatCard({ label, value, hint, icon, tone }) {
  const Icon = icon;
  return (
    <div className={`${card} p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </div>
  );
}

function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function AdminDashboard() {
  const { admin } = useOutletContext();
  const canSeeLeads = LEAD_MANAGER_ROLES.includes(admin.admin_role);

  if (!canSeeLeads) {
    const isEditor = CATALOG_MANAGER_ROLES.includes(admin.admin_role);
    return (
      <section className={`${card} p-6 md:p-8`}>
        <p className="text-sm font-medium text-indigo-600">{roleLabel(admin.admin_role)}</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Welcome, {admin.name}</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          {isEditor
            ? 'Manage tool names, categories, visibility and order, and write blog posts.'
            : 'Manage page titles, descriptions, social tags and redirects, and check the SEO audit.'}
        </p>
        <Link
          to={isEditor ? '/admin/tools' : '/admin/seo'}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          {isEditor ? 'Open Tools & Categories' : 'Open SEO'}
          <FiArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return <LeadManagerDashboard />;
}

function LeadManagerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.dashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading dashboard...</p>;

  const { total_referrals: referrals, total_leads: leads, total_form_opens: opens } = data.stats;
  const conversion = opens > 0 ? `${((leads / opens) * 100).toFixed(1)}%` : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Overview</h2>
          <p className="mt-1 text-sm text-slate-500">Referral partners, form visits and submitted leads at a glance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/leads"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <FiInbox className="h-4 w-4" aria-hidden="true" />
            View leads
          </Link>
          <Link
            to="/admin/referrals/create"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <FiPlus className="h-4 w-4" aria-hidden="true" />
            New referral
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Referral partners" value={referrals} hint="Partner accounts" icon={FiShare2} tone="bg-indigo-50 text-indigo-600" />
        <StatCard label="Leads" value={leads} hint="Forms submitted" icon={FiInbox} tone="bg-emerald-50 text-emerald-600" />
        <StatCard label="Form opens" value={opens} hint="Visits to referral forms" icon={FiEye} tone="bg-sky-50 text-sky-600" />
        <StatCard label="Conversion" value={conversion} hint="Leads ÷ form opens" icon={FiTrendingUp} tone="bg-amber-50 text-amber-600" />
      </div>

      <section className={card}>
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recent leads</h3>
            <p className="text-sm text-slate-500">The latest submissions from referral forms.</p>
          </div>
          <Link to="/admin/leads" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {data.recent_leads.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <FiInbox className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-slate-900">No leads yet</p>
            <p className="mt-1 text-sm text-slate-500">Leads appear here as soon as someone submits a referral form.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Lead</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Referral</th>
                  <th className="px-5 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recent_leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                          {initials(lead.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-slate-900">{lead.name}</span>
                          <span className="block truncate text-xs text-slate-500">{lead.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{lead.phone}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {lead.referral_name}
                        <span className="ml-1 text-slate-400">· {lead.referral_code}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500">
                      {new Date(lead.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
