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
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Referrals</h2>
          <p className="text-slate-500">Create and manage referral user accounts.</p>
        </div>
        <Link
          to="/admin/referrals/create"
          className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition"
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
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
        />
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700">Search</button>
      </form>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading referrals...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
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
                <tr key={referral.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="rounded-l-lg px-4 py-4 font-semibold">{referral.name}</td>
                  <td>{referral.email}</td>
                  <td><code className="rounded-lg bg-white px-2 py-1 font-semibold text-indigo-600">{referral.code}</code></td>
                  <td>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${ referral.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600' }`}>
                      {referral.status}
                    </span>
                  </td>
                  <td>{referral.form_opens}</td>
                  <td>{referral.leads_count}</td>
                  <td className="rounded-r-lg pr-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100"
                        to={`/admin/referrals/${referral.id}`}
                      >
                        View
                      </Link>
                      <Link
                        className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-100"
                        to={`/admin/referrals/edit/${referral.id}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(referral.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {referrals.length === 0 && (
                <tr><td colSpan="7" className="py-6 text-center text-slate-500">No referral accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
