import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi, adminAuth } from '../../lib/referralApi';
import './admin.css';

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
    <div className="wp-login min-h-screen px-4 pt-[8vh] pb-16">
      <div className="mx-auto w-full max-w-[320px]">
        <div className="mb-6 flex flex-col items-center gap-2">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1d2327] text-xl font-bold text-white">TP</span>
          <h1 className="text-lg font-semibold text-[#1d2327]">ToolkitPro Admin</h1>
        </div>

        <form onSubmit={handleSubmit} className="wp-login-box space-y-4 px-6 pb-8 pt-6">
          {error && <p className="bg-red-50 p-3 text-sm">{error}</p>}
          <label className="block space-y-1">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full px-2 py-1.5 text-2xl"
              autoComplete="username"
              required
            />
          </label>
          <label className="block space-y-1">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full px-2 py-1.5 text-2xl"
              autoComplete="current-password"
              required
            />
          </label>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-[3px] bg-indigo-600 px-3 py-1.5 text-[13px] text-white disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-3 px-6 text-sm">
          <p>
            <Link to="/referral/login" className="wp-login-link">Are you a referral partner? Go to Referral Login</Link>
          </p>
          <p>
            <a href="/" className="wp-login-link">← Go to ToolkitPro</a>
          </p>
        </div>
      </div>
    </div>
  );
}
