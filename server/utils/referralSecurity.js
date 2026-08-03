import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';

const TOKEN_SECRET = process.env.REFERRAL_JWT_SECRET || process.env.JWT_SECRET || 'referral-secret-change-in-production';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(String(password), salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;

  const derived = scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, 'hex');
  const actual = Buffer.from(derived.toString('hex'), 'hex');

  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function createToken(payload, expiresInSeconds = 86400) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const data = JSON.stringify({ ...payload, exp });
  const b64 = Buffer.from(data, 'utf8').toString('base64url');
  const sig = createHmac('sha256', TOKEN_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

export function createReferralRef(code, expiresInSeconds = 86400 * 365 * 2) {
  const normalized = normalizeReferralCode(code);
  if (!normalized) return '';
  return createToken({ code: normalized }, expiresInSeconds);
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;

  const [b64, sig] = token.split('.');
  if (!b64 || !sig) return null;

  const expected = createHmac('sha256', TOKEN_SECRET).update(b64).digest('base64url');
  if (sig !== expected) return null;

  try {
    const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export function hashIp(value) {
  if (!value) return null;
  return createHmac('sha256', TOKEN_SECRET).update(String(value)).digest('hex');
}

export function generateReferralCode() {
  return `REF${randomBytes(4).toString('hex').toUpperCase()}`;
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function normalizeReferralCode(code) {
  return String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
}

export function resolveReferralCode(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';

  // Preferred opaque token format.
  const tokenPayload = verifyToken(raw);
  if (tokenPayload?.code) {
    return normalizeReferralCode(tokenPayload.code);
  }

  // Allow lightweight base64/base64url encoded refs.
  try {
    const decoded = Buffer.from(raw, 'base64url').toString('utf8');
    const normalized = normalizeReferralCode(decoded);
    if (normalized) return normalized;
  } catch {
    // ignore decode failures and fall back below
  }

  // Plain legacy referral codes continue to work.
  if (/^[A-Z0-9_-]{4,}$/i.test(raw)) {
    return normalizeReferralCode(raw);
  }

  return normalizeReferralCode(raw);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
}

export function maskEmail(email) {
  const value = String(email || '');
  const [name, domain] = value.split('@');
  if (!name || !domain) return '****';
  return `${name[0] || '*'}****@${domain}`;
}

export function maskPhone(phone) {
  const value = String(phone || '');
  if (value.length <= 4) return '****';
  const start = value.slice(0, 2);
  const end = value.slice(-2);
  return `${start}${'*'.repeat(Math.max(value.length - 4, 4))}${end}`;
}
