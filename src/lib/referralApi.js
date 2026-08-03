import { API_BASE_URL } from './api';

const API_BASE = (import.meta.env.VITE_REFERRAL_API_BASE_URL || API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const adminAuth = {
  getToken: () => localStorage.getItem('admin_token') || '',
  setToken: (token) => localStorage.setItem('admin_token', token),
  clear: () => localStorage.removeItem('admin_token'),
  headers: () => ({ Authorization: `Bearer ${adminAuth.getToken()}` }),
};

export const referralAuth = {
  getToken: () => localStorage.getItem('referral_token') || '',
  setToken: (token) => localStorage.setItem('referral_token', token),
  clear: () => localStorage.removeItem('referral_token'),
  headers: () => ({ Authorization: `Bearer ${referralAuth.getToken()}` }),
};

export const adminApi = {
  login: (payload) => request('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }),
  dashboard: () => request('/api/admin/dashboard', { headers: adminAuth.headers() }),
  referrals: (search = '') => request(`/api/admin/referrals${search ? `?search=${encodeURIComponent(search)}` : ''}`, { headers: adminAuth.headers() }),
  referral: (id) => request(`/api/admin/referrals/${id}`, { headers: adminAuth.headers() }),
  createReferral: (payload) => request('/api/admin/referrals', { method: 'POST', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  updateReferral: (id, payload) => request(`/api/admin/referrals/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  deleteReferral: (id) => request(`/api/admin/referrals/${id}`, { method: 'DELETE', headers: adminAuth.headers() }),
  leads: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    return request(`/api/admin/leads${query.toString() ? `?${query}` : ''}`, { headers: adminAuth.headers() });
  },
};

export const referralApi = {
  login: (payload) => request('/api/referral/login', { method: 'POST', body: JSON.stringify(payload) }),
  dashboard: () => request('/api/referral/dashboard', { headers: referralAuth.headers() }),
  leads: () => request('/api/referral/leads', { headers: referralAuth.headers() }),
};

export const leadApi = {
  validate: (code) => request(`/api/leads/referral/${encodeURIComponent(code)}?track=1`),
  submit: (payload) => request('/api/leads', { method: 'POST', body: JSON.stringify(payload) }),
};

export const TOOL_OPTIONS = [
  'All Tools',
  'ToolkitPro AI',
  'Education Tools',
  'Kids Tool',
  'Text Tools',
  'Developer Tools',
  'PDF Tools',
  'SEO Tools',
  'Writing Tools',
  'Security & Random',
  'Calculators',
];
