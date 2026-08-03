import { useEffect, useState } from 'react';
import { referralApi } from '../../lib/referralApi';

export default function ReferralLeads() {
  const [leads, setLeads] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    referralApi.leads()
      .then((data) => setLeads(data.leads || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-6 shadow">
      <h1 className="text-2xl font-black">My Leads</h1>
      <p className="mb-5 text-[var(--muted)]">Contact details are masked for privacy.</p>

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
                <th>Tools</th>
                <th>Other Details</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-[var(--border)] align-top">
                  <td className="py-3 font-semibold">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{Array.isArray(lead.tools_interested) ? lead.tools_interested.join(', ') : ''}</td>
                  <td className="max-w-xs">{lead.other_details || '-'}</td>
                  <td>{new Date(lead.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan="6" className="py-6 text-center text-[var(--muted)]">No leads yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
