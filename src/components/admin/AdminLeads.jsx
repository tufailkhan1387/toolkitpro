import { useEffect, useState } from 'react';
import { adminApi, TOOL_OPTIONS } from '../../lib/referralApi';

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [filters, setFilters] = useState({ referralId: '', tool: '', startDate: '', endDate: '', search: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);

  const loadLeads = (value = filters) => {
    setLoading(true);
    adminApi.leads(value)
      .then((data) => {
        setLeads(data.leads || []);
        setReferrals(data.referrals || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    adminApi.leads({})
      .then((data) => {
        if (!active) return;
        setLeads(data.leads || []);
        setReferrals(data.referrals || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-6 shadow">
      <h2 className="text-2xl font-black">Leads</h2>
      <p className="mb-5 text-[var(--muted)]">Global lead view with full contact details.</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          loadLeads();
        }}
        className="mb-6 grid gap-3 md:grid-cols-6"
      >
        <input
          value={filters.search}
          onChange={(event) => updateFilter('search', event.target.value)}
          placeholder="Search name/email/phone"
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 md:col-span-2"
        />
        <select
          value={filters.referralId}
          onChange={(event) => updateFilter('referralId', event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
        >
          <option value="">All referrals</option>
          {referrals.map((referral) => (
            <option key={referral.id} value={referral.id}>{referral.name} ({referral.code})</option>
          ))}
        </select>
        <select
          value={filters.tool}
          onChange={(event) => updateFilter('tool', event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
        >
          <option value="">All tools</option>
          {TOOL_OPTIONS.map((tool) => <option key={tool} value={tool}>{tool}</option>)}
        </select>
        <input
          type="date"
          value={filters.startDate}
          onChange={(event) => updateFilter('startDate', event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
        />
        <input
          type="date"
          value={filters.endDate}
          onChange={(event) => updateFilter('endDate', event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
        />
        <button className="rounded-xl bg-[#667eea] px-4 py-2 font-bold text-white md:col-span-6">Apply Filters</button>
      </form>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      {loading ? (
        <p className="text-[var(--muted)]">Loading leads...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[var(--muted)]">
              <tr>
                <th className="py-3">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Referral</th>
                <th>Details</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-[var(--border)] align-top">
                  <td className="py-3 font-semibold">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.referral_name} ({lead.referral_code})</td>
                  <td className="max-w-xs">{lead.other_details || '-'}</td>
                  <td>{new Date(lead.created_at).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setSelectedLead(lead)}
                      className="rounded-lg bg-[#eef2ff] px-3 py-2 text-xs font-bold text-[#4f46e5] transition hover:bg-[#e0e7ff]"
                    >
                      Details + Tools
                    </button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan="7" className="py-6 text-center text-[var(--muted)]">No leads found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-[#667eea]">Lead Details</p>
                <h3 className="text-2xl font-black">{selectedLead.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Email</p>
                <p className="mt-1 break-all font-semibold">{selectedLead.email}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Phone</p>
                <p className="mt-1 font-semibold">{selectedLead.phone}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Referral</p>
                <p className="mt-1 font-semibold">{selectedLead.referral_name}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Referral Code</p>
                <p className="mt-1 font-semibold">{selectedLead.referral_code}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-500">Tools Interested</p>
                {Array.isArray(selectedLead.tools_interested) && selectedLead.tools_interested.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedLead.tools_interested.map((tool) => (
                      <span key={tool} className="rounded-full bg-[#eef2ff] px-3 py-1 text-sm font-bold text-[#4f46e5]">
                        {tool}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 font-semibold">-</p>
                )}
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-500">Other Details</p>
                <p className="mt-1 whitespace-pre-wrap font-semibold">{selectedLead.other_details || '-'}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 md:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-500">Submitted Date</p>
                <p className="mt-1 font-semibold">{new Date(selectedLead.created_at).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
