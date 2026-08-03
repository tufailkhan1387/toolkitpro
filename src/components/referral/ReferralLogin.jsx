import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { referralApi, referralAuth } from '../../lib/referralApi';

export default function ReferralLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await referralApi.login({ email, password });
      referralAuth.setToken(data.token);
      navigate('/referral/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-16 text-[var(--fg)]">
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--border)] bg-[var(--card-bg)] p-8 shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#667eea]">Referral Portal</p>
        <h1 className="mt-2 text-3xl font-black">Referral Login</h1>
        <p className="mt-2 text-[var(--muted)]">Sign in to view your referral link, stats, and submitted leads.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3"
            required
          />
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#667eea] px-4 py-3 font-bold text-white disabled:opacity-60">
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
