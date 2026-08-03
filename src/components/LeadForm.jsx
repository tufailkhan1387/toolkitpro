import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { leadApi, TOOL_OPTIONS } from '../lib/referralApi';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  tools_interested: [],
  other_details: '',
};
const ALL_TOOLS_OPTION = 'All Tools';

export default function LeadForm() {
  const [searchParams] = useSearchParams();
  const referralParam = useMemo(() => (searchParams.get('ref') || '').trim(), [searchParams]);
  const [referral, setReferral] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!referralParam) {
      setError('Referral code is missing.');
      setLoading(false);
      return;
    }

    leadApi.validate(referralParam)
      .then((data) => {
        setReferral(data.referral);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [referralParam]);

  const toggleTool = (tool) => {
    setForm((current) => {
      const exists = current.tools_interested.includes(tool);

      if (tool === ALL_TOOLS_OPTION) {
        return {
          ...current,
          tools_interested: exists ? [] : [...TOOL_OPTIONS],
        };
      }

      const withoutAllTools = current.tools_interested.filter((item) => item !== ALL_TOOLS_OPTION);
      let nextTools = exists
        ? withoutAllTools.filter((item) => item !== tool)
        : [...withoutAllTools, tool];

      const selectableCount = TOOL_OPTIONS.filter((item) => item !== ALL_TOOLS_OPTION).length;
      if (nextTools.length === selectableCount) {
        nextTools = [ALL_TOOLS_OPTION, ...nextTools];
      }

      return {
        ...current,
        tools_interested: nextTools,
      };
    });
  };

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await leadApi.submit({ ...form, referral_code: referralParam });
      setSuccess(true);
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[var(--bg)] px-4 py-16 text-center text-[var(--muted)]">Loading referral form...</div>;
  }

  if (error && !referral) {
    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-16 text-[var(--fg)]">
        <div className="mx-auto max-w-xl rounded-3xl border border-[var(--border)] bg-[var(--card-bg)] p-8 text-center shadow-lg">
          <h1 className="text-3xl font-black">Referral unavailable</h1>
          <p className="mt-3 text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-12 text-[var(--fg)]">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[var(--border)] bg-[var(--card-bg)] p-8 shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#667eea]">ToolkitPro Lead Form</p>
        <h1 className="mt-2 text-3xl font-black">Tell us what you need</h1>

        {success ? (
          <div className="mt-8 rounded-2xl bg-green-50 p-6 text-green-700">
            <h2 className="text-xl font-black">Thank you</h2>
            <p>Your lead was submitted successfully. Our team will review it soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <input
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
              required
            />
            <div className="grid gap-4 md:grid-cols-2">
              <input
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                placeholder="Email"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
                required
              />
              <input
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                placeholder="Phone"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
                required
              />
            </div>
            <div>
              <p className="mb-3 font-semibold">Tools Interested</p>
              <div className="grid gap-2 md:grid-cols-2">
                {TOOL_OPTIONS.map((tool) => (
                  <label key={tool} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
                    <input
                      type="checkbox"
                      checked={form.tools_interested.includes(tool)}
                      onChange={() => toggleTool(tool)}
                    />
                    <span>{tool}</span>
                  </label>
                ))}
              </div>
            </div>
            <textarea
              value={form.other_details}
              onChange={(event) => updateField('other_details', event.target.value)}
              placeholder="Other details (optional)"
              rows="4"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
            />
            {error && <p className="rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
            <button disabled={submitting} className="rounded-xl bg-[#667eea] px-5 py-3 font-bold text-white disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit Lead'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
