import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi, adminAuth } from '../../lib/referralApi';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@toolkitpro.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await adminApi.login({ email, password });
      adminAuth.setToken(data.token);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-16 text-[var(--fg)]">
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--border)] bg-[var(--card-bg)] p-8 shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#667eea]">ToolkitPro</p>
        <h1 className="mt-2 text-3xl font-black">Admin Login</h1>
        <p className="mt-2 text-[var(--muted)]">Sign in to manage referral accounts and leads.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--fg)]"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-[var(--fg)]"
            required
          />
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#667eea] px-4 py-3 font-bold text-white transition hover:bg-[#5a67d8] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[var(--border)] text-center">
          <p className="text-sm text-[var(--muted)] mb-3">Are you a referral partner?</p>
          <Link
            to="/referral/login"
            className="inline-block w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm font-semibold text-[var(--fg)] no-underline transition hover:border-[#667eea] hover:text-[#667eea]"
          >
            Go to Referral Login
          </Link>
        </div>
      </div>
    </div>
  );
}
