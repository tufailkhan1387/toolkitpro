import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { buildReferralUrl } from '../../lib/referralUrl';

export default function AdminReferralDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.referral(id)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [id]);

  const referralLink = data?.referral
    ? buildReferralUrl(data.referral.code, data.referral.referral_url)
    : '';

  const copyUrl = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading referral...</p>;
  if (!data.referral) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <Link to="/admin/referrals" className="font-semibold text-indigo-600">Back to referrals</Link>
        <p className="mt-4 text-red-600">Referral details could not be loaded.</p>
      </div>
    );
  }

  const leads = Array.isArray(data.leads) ? data.leads : [];

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link to="/admin/referrals" className="font-semibold text-indigo-600">Back to referrals</Link>
            <h2 className="mt-2 text-xl font-semibold">{data.referral.name}</h2>
            <p className="text-slate-500">{data.referral.email}</p>
          </div>
          <Link to={`/admin/referrals/edit/${data.referral.id}`} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white">
            Edit
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-indigo-50 p-4">
            <p className="text-sm text-slate-500">Code</p>
            <p className="text-xl font-semibold">{data.referral.code}</p>
          </div>
          <div className="rounded-lg bg-indigo-50 p-4">
            <p className="text-sm text-slate-500">Status</p>
            <p className="text-xl font-semibold capitalize">{data.referral.status}</p>
          </div>
          <div className="rounded-lg bg-indigo-50 p-4">
            <p className="text-sm text-slate-500">Form Opens</p>
            <p className="text-xl font-semibold">{data.referral.form_opens}</p>
          </div>
          <div className="rounded-lg bg-indigo-50 p-4">
            <p className="text-sm text-slate-500">Submitted Leads</p>
            <p className="text-xl font-semibold">{data.referral.leads_count}</p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-500">Referral URL</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <code className="break-all">{referralLink}</code>
            <button onClick={copyUrl} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white">
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow">
        <h3 className="mb-4 text-xl font-semibold">Referral Leads</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-3">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Tools</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-slate-200">
                  <td className="py-3 font-semibold">{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.tools_interested.join(', ')}</td>
                  <td>{new Date(lead.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan="5" className="py-6 text-center text-slate-500">No leads for this referral yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
