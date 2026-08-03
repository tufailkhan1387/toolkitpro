import { createReferralRef } from './referralSecurity.js';
const PRODUCTION_APP_URL = 'https://toolkitpro.cloud';

function isLocalhostUrl(url) {
  return /localhost|127\.0\.0\.1/i.test(url || '');
}

/**
 * Public site base URL (no trailing slash).
 * In production, ignores localhost APP_URL so referral links use the live domain.
 */
export function getAppBaseUrl() {
  const fromEnv = (process.env.APP_URL || process.env.CORS_ORIGIN || '').trim().replace(/\/$/, '');

  if (fromEnv && !isLocalhostUrl(fromEnv)) {
    return fromEnv;
  }

  if (process.env.NODE_ENV === 'production') {
    return PRODUCTION_APP_URL;
  }

  return fromEnv || 'http://localhost:5173';
}

export function buildReferralUrl(code) {
  const ref = createReferralRef(code) || code;
  return `${getAppBaseUrl()}/lead-form?ref=${encodeURIComponent(ref)}`;
}
