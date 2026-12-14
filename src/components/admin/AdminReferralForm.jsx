import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  code: '',
  status: 'active',
};

export default function AdminReferralForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    adminApi.referral(id)
      .then((data) => {
        if (!data?.referral) {
          setError('Referral details could not be loaded.');
          return;
        }
        setForm({
          name: data.referral.name,
          email: data.referral.email,
          password: '',
          code: data.referral.code,
          status: data.referral.status,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, code: form.code.trim().toUpperCase() };
      if (isEdit && !payload.password) delete payload.password;
      const data = isEdit ? await adminApi.updateReferral(id, payload) : await adminApi.createReferral(payload);
      if (data?.referral?.id) {
        navigate(`/admin/referrals/${data.referral.id}`, { replace: true });
      } else {
        navigate('/admin/referrals', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-slate-500">Loading referral...</p>;

  return (
    <section className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 shadow">
      <div className="mb-6">
        <Link to="/admin/referrals" className="font-semibold text-indigo-600">Back to referrals</Link>
        <h2 className="mt-2 text-xl font-semibold">{isEdit ? 'Edit Referral' : 'Create Referral'}</h2>
        <p className="text-slate-500">Codes may be entered manually or left blank for auto-generation.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          placeholder="Referral name"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          required
        />
        <input
          type="email"
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
          placeholder="Email"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          required
        />
        <input
          type="password"
          value={form.password}
          onChange={(event) => updateField('password', event.target.value)}
          placeholder={isEdit ? 'New password (leave blank to keep current)' : 'Password'}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          required={!isEdit}
        />
        <input
          value={form.code}
          onChange={(event) => updateField('code', event.target.value.toUpperCase())}
          placeholder="Referral code, for example ABC123"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        />
        <select
          value={form.status}
          onChange={(event) => updateField('status', event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        {error && <p className="rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
        <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Referral'}
        </button>
      </form>
    </section>
  );
}
