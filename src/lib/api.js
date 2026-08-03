/**
 * API base: https://toolkitpro.cloud/api/your-route
 * Set VITE_API_BASE_URL in .env (default: https://toolkitpro.cloud)
 */
const envBase = import.meta.env.VITE_API_BASE_URL;
const configuredBase =
  envBase !== undefined && String(envBase).trim() !== ''
    ? String(envBase).trim()
    : 'https://toolkitpro.cloud';

export const API_BASE_URL = configuredBase.replace(/\/$/, '');

/**
 * @param {string} route - e.g. '/ai/chat' or '/api/ai/chat'
 * @returns {string} Full URL or same-origin path for dev proxy
 */
export function apiUrl(route) {
  const path = route.startsWith('/') ? route : `/${route}`;
  const apiPath = path.startsWith('/api/') ? path : path.startsWith('/api') ? path : `/api${path}`;

  if (API_BASE_URL) {
    return `${API_BASE_URL}${apiPath}`;
  }
  return apiPath;
}

/**
 * Absolute URL for paths returned by the API (e.g. /uploads/file.png)
 */
export function assetUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (API_BASE_URL) return `${API_BASE_URL}${normalized}`;
  return normalized;
}

/** Root for attendance/auth routes: https://toolkitpro.cloud/api */
export function getApiRoot() {
  const custom = import.meta.env.VITE_ATTENDANCE_API_URL?.trim();
  if (custom) return custom.replace(/\/$/, '');
  return apiUrl('');
}
