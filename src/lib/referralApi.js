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
    const error = new Error(data.error || 'Request failed');
    error.status = res.status;
    throw error;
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
  me: () => request('/api/admin/me', { headers: adminAuth.headers() }),
  dashboard: () => request('/api/admin/dashboard', { headers: adminAuth.headers() }),
  users: () => request('/api/admin/users', { headers: adminAuth.headers() }),
  createUser: (payload) => request('/api/admin/users', { method: 'POST', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  updateUser: (id, payload) => request(`/api/admin/users/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE', headers: adminAuth.headers() }),
  auditLogs: () => request('/api/admin/audit-logs?limit=500', { headers: adminAuth.headers() }),
  catalog: () => request('/api/admin/catalog', { headers: adminAuth.headers() }),
  updateCategory: (id, payload) => request(`/api/admin/catalog/categories/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  reorderCategories: (ids) => request('/api/admin/catalog/categories/order', { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify({ ids }) }),
  updateTool: (id, payload) => request(`/api/admin/catalog/tools/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  relatedTools: () => request('/api/admin/related-tools', { headers: adminAuth.headers() }),
  saveRelatedTools: (payload) => request('/api/admin/related-tools', { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  blogPosts: () => request('/api/admin/blog', { headers: adminAuth.headers() }),
  blogPost: (id) => request(`/api/admin/blog/${id}`, { headers: adminAuth.headers() }),
  createBlogPost: (payload) => request('/api/admin/blog', { method: 'POST', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  updateBlogPost: (id, payload) => request(`/api/admin/blog/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  deleteBlogPost: (id) => request(`/api/admin/blog/${id}`, { method: 'DELETE', headers: adminAuth.headers() }),
  reorderBlogPosts: (ids) => request('/api/admin/blog/order', { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify({ ids }) }),
  faqs: () => request('/api/admin/faqs', { headers: adminAuth.headers() }),
  saveFaqs: (payload) => request('/api/admin/faqs', { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  resetFaqs: (path) => request(`/api/admin/faqs?path=${encodeURIComponent(path)}`, { method: 'DELETE', headers: adminAuth.headers() }),
  seo: () => request('/api/admin/seo', { headers: adminAuth.headers() }),
  saveSeoPage: (payload) => request('/api/admin/seo/pages', { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  createRedirect: (payload) => request('/api/admin/seo/redirects', { method: 'POST', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  updateRedirect: (id, payload) => request(`/api/admin/seo/redirects/${id}`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify(payload) }),
  deleteRedirect: (id) => request(`/api/admin/seo/redirects/${id}`, { method: 'DELETE', headers: adminAuth.headers() }),
  reorderTools: (categoryId, ids) => request(`/api/admin/catalog/categories/${categoryId}/tools/order`, { method: 'PUT', headers: adminAuth.headers(), body: JSON.stringify({ ids }) }),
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
