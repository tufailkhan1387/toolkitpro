/**
 * Resolve referral link for display/copy.
 * Uses live site origin when API still returns localhost (misconfigured APP_URL).
 */
export function buildReferralUrl(code, serverUrl) {
  if (!code) return serverUrl || '';

  const encodedRef = encodeReferralRef(code);
  const path = `/lead-form?ref=${encodeURIComponent(encodedRef)}`;

  if (serverUrl && !/localhost|127\.0\.0\.1/i.test(serverUrl)) {
    return serverUrl;
  }

  const envBase = import.meta.env.VITE_APP_URL?.trim().replace(/\/$/, '');
  if (envBase && !/localhost|127\.0\.0\.1/i.test(envBase)) {
    return `${envBase}${path}`;
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }

  return serverUrl || path;
}

function encodeReferralRef(code) {
  const value = String(code || '').trim();
  if (!value) return '';

  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    try {
      return window.btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch {
      // Fall through to plain value.
    }
  }

  return value;
}
