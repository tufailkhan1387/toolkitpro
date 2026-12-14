/**
 * Central OpenAI API key access.
 * Secrets come only from environment / runtime override (never DB/source/logs).
 */

let runtimeOverride = null; // { active?: string, previous?: string } | null

/** Normalize env/hosting-panel values (quotes, trailing semicolons, etc.). */
export function sanitizeApiKey(raw) {
  if (raw == null) return '';
  let value = String(raw).trim();
  value = value.replace(/^['"]+/, '').replace(/['";]+$/, '').trim();
  const match = value.match(/sk-[A-Za-z0-9_-]+/);
  return match ? match[0] : value;
}

/** Masked fingerprint for logs/status — not enough to reconstruct the key. */
export function fingerprintKey(key) {
  const cleaned = sanitizeApiKey(key);
  if (!cleaned) return null;
  const tail = cleaned.slice(-4);
  return `****${tail}`;
}

export function getActiveKey() {
  if (runtimeOverride?.active) return sanitizeApiKey(runtimeOverride.active);
  return sanitizeApiKey(process.env.OPENAI_API_KEY);
}

export function getPreviousKey() {
  if (runtimeOverride && Object.prototype.hasOwnProperty.call(runtimeOverride, 'previous')) {
    return sanitizeApiKey(runtimeOverride.previous);
  }
  return sanitizeApiKey(process.env.OPENAI_API_KEY_PREVIOUS);
}

export function hasActiveKey() {
  return Boolean(getActiveKey());
}

/**
 * In-process override after a validated rotation.
 * Does not persist secrets to disk — update env/secret manager for durability.
 */
export function setRuntimeKeys({ active, previous } = {}) {
  runtimeOverride = {
    active: active != null ? sanitizeApiKey(active) : getActiveKey(),
    previous: previous != null ? sanitizeApiKey(previous) : '',
  };
}

export function clearRuntimeOverride() {
  runtimeOverride = null;
}

export function getKeyProviderStatus() {
  const active = getActiveKey();
  const previous = getPreviousKey();
  return {
    configured: Boolean(active),
    hasPrevious: Boolean(previous),
    activeKeyFingerprint: fingerprintKey(active),
    previousKeyFingerprint: fingerprintKey(previous),
    runtimeOverrideActive: Boolean(runtimeOverride),
  };
}
