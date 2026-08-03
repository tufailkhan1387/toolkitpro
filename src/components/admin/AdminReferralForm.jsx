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

  if (loading) return <p className="text-[var(--muted)]">Loading referral...</p>;

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-6 shadow">
      <div className="mb-6">
        <Link to="/admin/referrals" className="font-semibold text-[#667eea]">Back to referrals</Link>
        <h2 className="mt-2 text-2xl font-black">{isEdit ? 'Edit Referral' : 'Create Referral'}</h2>
        <p className="text-[var(--muted)]">Codes may be entered manually or left blank for auto-generation.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          placeholder="Referral name"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
          required
        />
        <input
          type="email"
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
          required
        />
        <input
          type="password"
          value={form.password}
          onChange={(event) => updateField('password', event.target.value)}
          placeholder={isEdit ? 'New password (leave blank to keep current)' : 'Password'}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
          required={!isEdit}
        />
        <input
          value={form.code}
          onChange={(event) => updateField('code', event.target.value.toUpperCase())}
          placeholder="Referral code, for example ABC123"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
        />
        <select
          value={form.status}
          onChange={(event) => updateField('status', event.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        {error && <p className="rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
        <button disabled={saving} className="rounded-xl bg-[#667eea] px-5 py-3 font-bold text-white disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Referral'}
        </button>
      </form>
    </section>
  );
}
