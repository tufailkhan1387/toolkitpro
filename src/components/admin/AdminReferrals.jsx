import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';

export default function AdminReferrals() {
  const [referrals, setReferrals] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReferrals = (value = search) => {
    setLoading(true);
    adminApi.referrals(value)
      .then((data) => setReferrals(data.referrals || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    adminApi.referrals('')
      .then((data) => {
        if (active) setReferrals(data.referrals || []);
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

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this referral account and related leads?')) return;
    try {
      await adminApi.deleteReferral(id);
      setReferrals((items) => items.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="rounded-3xl border border-white/70 bg-white p-6 shadow-lg shadow-indigo-100/60">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">Referrals</h2>
          <p className="text-[var(--muted)]">Create and manage referral user accounts.</p>
        </div>
        <Link
          to="/admin/referrals/create"
          className="rounded-2xl bg-gradient-to-r from-[#667eea] to-[#764ba2] px-5 py-3 font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          Create Referral
        </Link>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          loadReferrals();
        }}
        className="mb-5 flex gap-2"
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, or code"
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-[#667eea] focus:bg-white focus:ring-4 focus:ring-indigo-100"
        />
        <button className="rounded-2xl bg-slate-900 px-5 py-3 font-black text-white transition hover:bg-slate-700">Search</button>
      </form>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      {loading ? (
        <p className="text-[var(--muted)]">Loading referrals...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th>Email</th>
                <th>Code</th>
                <th>Status</th>
                <th>Opens</th>
                <th>Leads</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((referral) => (
                <tr key={referral.id} className="bg-slate-50/80 shadow-sm">
                  <td className="rounded-l-2xl px-4 py-4 font-bold">{referral.name}</td>
                  <td>{referral.email}</td>
                  <td><code className="rounded-lg bg-white px-2 py-1 font-bold text-[#4f46e5]">{referral.code}</code></td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-black capitalize ${
                      referral.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {referral.status}
                    </span>
                  </td>
                  <td>{referral.form_opens}</td>
                  <td>{referral.leads_count}</td>
                  <td className="rounded-r-2xl pr-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        className="rounded-xl bg-[#eef2ff] px-3 py-2 text-xs font-black text-[#4f46e5] transition hover:bg-[#e0e7ff]"
                        to={`/admin/referrals/${referral.id}`}
                      >
                        View
                      </Link>
                      <Link
                        className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-black text-amber-600 transition hover:bg-amber-100"
                        to={`/admin/referrals/edit/${referral.id}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(referral.id)}
                        className="rounded-xl bg-red-50 px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {referrals.length === 0 && (
                <tr><td colSpan="7" className="py-6 text-center text-[var(--muted)]">No referral accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
