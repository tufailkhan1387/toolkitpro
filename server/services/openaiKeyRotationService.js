import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';
import {
  fingerprintKey,
  getActiveKey,
  getPreviousKey,
  getKeyProviderStatus,
  sanitizeApiKey,
  setRuntimeKeys,
} from './openaiKeyProvider.js';
import { resetOpenAIClient } from './openaiClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const STATE_PATH = path.join(DATA_DIR, 'openai-key-rotation-state.json');
const LOCK_PATH = path.join(DATA_DIR, 'openai-rotation.lock');

const LOCK_STALE_MS = 2 * 60 * 1000;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readState() {
  try {
    if (!fs.existsSync(STATE_PATH)) return {};
    const raw = fs.readFileSync(STATE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    // Never accept secrets if somehow written
    delete parsed.activeKey;
    delete parsed.previousKey;
    delete parsed.newKey;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeState(patch) {
  ensureDataDir();
  const next = {
    ...readState(),
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  delete next.activeKey;
  delete next.previousKey;
  delete next.newKey;
  fs.writeFileSync(STATE_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function acquireLock() {
  ensureDataDir();
  try {
    if (fs.existsSync(LOCK_PATH)) {
      const stat = fs.statSync(LOCK_PATH);
      if (Date.now() - stat.mtimeMs > LOCK_STALE_MS) {
        fs.unlinkSync(LOCK_PATH);
      }
    }
    const fd = fs.openSync(LOCK_PATH, 'wx');
    fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: new Date().toISOString() }));
    fs.closeSync(fd);
    return true;
  } catch (err) {
    if (err && err.code === 'EEXIST') return false;
    throw err;
  }
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_PATH)) fs.unlinkSync(LOCK_PATH);
  } catch {
    // ignore
  }
}

/**
 * Minimal validation request — never logs the key.
 * Uses models.list (cheap / no completion tokens).
 */
export async function validateKey(key, { clientFactory } = {}) {
  const cleaned = sanitizeApiKey(key);
  if (!cleaned) {
    return { ok: false, error: 'API key is empty or invalid format' };
  }

  try {
    const factory = clientFactory || ((apiKey) => new OpenAI({ apiKey }));
    const client = factory(cleaned);
    const page = await client.models.list({ limit: 1 });
    if (!page) {
      return { ok: false, error: 'Validation returned an empty response' };
    }
    return { ok: true, fingerprint: fingerprintKey(cleaned) };
  } catch (err) {
    const message = err?.message || 'OpenAI key validation failed';
    // Strip any accidental key material from error text
    const safe = String(message).replace(/sk-[A-Za-z0-9_-]+/g, '[redacted]');
    return { ok: false, error: safe };
  }
}

export function getActiveKeyForRequests() {
  return getActiveKey();
}

export function prepareRotation() {
  const status = getKeyProviderStatus();
  const state = readState();
  return {
    configured: status.configured,
    hasPrevious: status.hasPrevious,
    activeKeyFingerprint: status.activeKeyFingerprint,
    previousKeyFingerprint: status.previousKeyFingerprint,
    lastRotationAt: state.lastRotationAt || null,
    pendingEnvSync: Boolean(state.pendingEnvSync),
    automaticCreationSupported: false,
    instructions: [
      'Create a new project API key in the OpenAI dashboard (API cannot create project keys).',
      'Keep the current key working until the new key is validated.',
      'Run: OPENAI_API_KEY_NEW=<new-key> npm run rotate:openai-key',
      'Then set OPENAI_API_KEY=<new> and OPENAI_API_KEY_PREVIOUS=<old> in your secret manager / .env',
      'Restart all server instances.',
      'After the transition period, revoke the previous key in the OpenAI dashboard.',
    ],
  };
}

/**
 * Validate new key, then switch process to use it (runtime).
 * On failure, leaves the previous active key unchanged.
 */
export async function activateNewKey(newKey, options = {}) {
  const cleanedNew = sanitizeApiKey(newKey);
  if (!cleanedNew) {
    const error = new Error('New OpenAI API key is missing or invalid');
    error.code = 'INVALID_NEW_KEY';
    throw error;
  }

  if (!acquireLock()) {
    const error = new Error('Another OpenAI key rotation is already in progress');
    error.code = 'ROTATION_IN_PROGRESS';
    throw error;
  }

  try {
    const currentActive = getActiveKey();
    if (currentActive && cleanedNew === currentActive) {
      const error = new Error('New key is identical to the currently active key');
      error.code = 'SAME_KEY';
      throw error;
    }

    const validation = await validateKey(cleanedNew, options);
    if (!validation.ok) {
      const error = new Error(`New key validation failed: ${validation.error}`);
      error.code = 'VALIDATION_FAILED';
      throw error;
    }

    const previous = currentActive || getPreviousKey() || '';
    setRuntimeKeys({ active: cleanedNew, previous });
    resetOpenAIClient();

    const state = writeState({
      lastRotationAt: new Date().toISOString(),
      activeKeyFingerprint: fingerprintKey(cleanedNew),
      previousKeyFingerprint: fingerprintKey(previous),
      pendingEnvSync: true,
      lastRotationResult: 'success',
    });

    return {
      success: true,
      activeKeyFingerprint: state.activeKeyFingerprint,
      previousKeyFingerprint: state.previousKeyFingerprint,
      lastRotationAt: state.lastRotationAt,
      pendingEnvSync: true,
      envSyncRequired: {
        OPENAI_API_KEY: '<set new key in secret manager — value not returned>',
        OPENAI_API_KEY_PREVIOUS: '<set previous active key — value not returned>',
      },
      message:
        'Runtime switched to the new key. Persist OPENAI_API_KEY and OPENAI_API_KEY_PREVIOUS in your secret store, then restart all instances. Revoke the previous key in OpenAI after the transition window.',
    };
  } finally {
    releaseLock();
  }
}

export function getRotationStatus() {
  const provider = getKeyProviderStatus();
  const state = readState();
  const rotationEnabled = String(process.env.OPENAI_KEY_ROTATION_ENABLED || 'false').toLowerCase() === 'true';
  const rotationDays = Number(process.env.OPENAI_KEY_ROTATION_DAYS || 30);

  return {
    configured: provider.configured,
    rotationEnabled,
    rotationDays,
    lastRotationAt: state.lastRotationAt || null,
    activeKeyFingerprint: provider.activeKeyFingerprint,
    previousKeyFingerprint: provider.previousKeyFingerprint,
    hasPrevious: provider.hasPrevious,
    pendingEnvSync: Boolean(state.pendingEnvSync),
    runtimeOverrideActive: provider.runtimeOverrideActive,
    automaticKeyCreationSupported: false,
  };
}

/** Reminder-only scheduler (does not create/revoke OpenAI keys). */
export function startOpenAIKeyRotationReminder(logger = console) {
  const enabled = String(process.env.OPENAI_KEY_ROTATION_ENABLED || 'false').toLowerCase() === 'true';
  if (!enabled) return () => {};

  const days = Number(process.env.OPENAI_KEY_ROTATION_DAYS || 30);
  const intervalMs = Math.max(60 * 60 * 1000, Number(process.env.OPENAI_KEY_ROTATION_CHECK_MS || 24 * 60 * 60 * 1000));

  const tick = () => {
    const status = getRotationStatus();
    if (!status.configured) {
      logger.warn('[openai-key-rotation] Enabled but no active key is configured');
      return;
    }
    if (!status.lastRotationAt) {
      logger.warn(
        `[openai-key-rotation] Reminder: no recorded rotation yet. Target interval is ${days} days. Create a new key in OpenAI dashboard and run npm run rotate:openai-key`
      );
      return;
    }
    const ageDays = (Date.now() - new Date(status.lastRotationAt).getTime()) / (24 * 60 * 60 * 1000);
    if (ageDays >= days) {
      logger.warn(
        `[openai-key-rotation] Reminder: active key fingerprint ${status.activeKeyFingerprint} is ~${Math.floor(ageDays)} days old (threshold ${days}). Rotate manually — OpenAI does not support programmatic project key creation.`
      );
    }
  };

  tick();
  const handle = setInterval(tick, intervalMs);
  if (typeof handle.unref === 'function') handle.unref();
  return () => clearInterval(handle);
}

/** Test helper — allow injecting state path behavior via clearing files. */
export function __testOnly_resetRotationFiles() {
  try {
    if (fs.existsSync(LOCK_PATH)) fs.unlinkSync(LOCK_PATH);
    if (fs.existsSync(STATE_PATH)) fs.unlinkSync(STATE_PATH);
  } catch {
    // ignore
  }
}

export const openaiKeyRotationService = {
  getActiveKey: getActiveKeyForRequests,
  validateKey,
  prepareRotation,
  activateNewKey,
  getRotationStatus,
  startOpenAIKeyRotationReminder,
};
