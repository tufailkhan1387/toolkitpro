import assert from 'node:assert/strict';
import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import {
  sanitizeApiKey,
  fingerprintKey,
  getActiveKey,
  getPreviousKey,
  hasActiveKey,
  setRuntimeKeys,
  clearRuntimeOverride,
  getKeyProviderStatus,
} from '../services/openaiKeyProvider.js';
import {
  validateKey,
  activateNewKey,
  prepareRotation,
  getRotationStatus,
  __testOnly_resetRotationFiles,
} from '../services/openaiKeyRotationService.js';
import { resetOpenAIClient } from '../services/openaiClient.js';

const ORIGINAL_ENV = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
  clearRuntimeOverride();
  resetOpenAIClient();
  __testOnly_resetRotationFiles();
}

describe('openaiKeyProvider', () => {
  beforeEach(restoreEnv);
  afterEach(restoreEnv);

  it('loads the active key from OPENAI_API_KEY', () => {
    process.env.OPENAI_API_KEY = 'sk-testactivekey1234567890abcdef';
    delete process.env.OPENAI_API_KEY_PREVIOUS;
    assert.equal(getActiveKey(), 'sk-testactivekey1234567890abcdef');
    assert.equal(hasActiveKey(), true);
  });

  it('reports missing key', () => {
    delete process.env.OPENAI_API_KEY;
    clearRuntimeOverride();
    assert.equal(getActiveKey(), '');
    assert.equal(hasActiveKey(), false);
  });

  it('sanitizes quotes and trailing semicolon', () => {
    assert.equal(sanitizeApiKey("'sk-abc123XYZ;'"), 'sk-abc123XYZ');
  });

  it('fingerprints without exposing the key', () => {
    const fp = fingerprintKey('sk-proj-ABCDEFGHtail99');
    assert.equal(fp, '****il99');
    assert.ok(!fp.includes('sk-proj'));
    assert.ok(fp.length <= 8);
  });

  it('keeps previous key separate from active', () => {
    process.env.OPENAI_API_KEY = 'sk-active11111111111111111111';
    process.env.OPENAI_API_KEY_PREVIOUS = 'sk-previous2222222222222222';
    assert.equal(getActiveKey(), 'sk-active11111111111111111111');
    assert.equal(getPreviousKey(), 'sk-previous2222222222222222');
    const status = getKeyProviderStatus();
    assert.equal(status.activeKeyFingerprint, '****1111');
    assert.equal(status.previousKeyFingerprint, '****2222');
  });
});

describe('openaiKeyRotationService', () => {
  beforeEach(restoreEnv);
  afterEach(restoreEnv);

  it('validateKey succeeds with a working mock client', async () => {
    const result = await validateKey('sk-validkeyaaaaaaaaaaaaaaaaaa', {
      clientFactory: () => ({
        models: { list: async () => ({ data: [{ id: 'gpt-test' }] }) },
      }),
    });
    assert.equal(result.ok, true);
    assert.equal(result.fingerprint, '****aaaa');
  });

  it('validateKey fails without changing secrets', async () => {
    const result = await validateKey('sk-badkeybbbbbbbbbbbbbbbbbbbb', {
      clientFactory: () => ({
        models: {
          list: async () => {
            throw new Error('401 Incorrect API key provided: sk-badkeybbbbbbbbbbbbbbbbbbbb');
          },
        },
      }),
    });
    assert.equal(result.ok, false);
    assert.ok(!result.error.includes('sk-badkey'));
    assert.ok(result.error.includes('[redacted]'));
  });

  it('failed rotation keeps the old active key', async () => {
    process.env.OPENAI_API_KEY = 'sk-oldkeycccccccccccccccccccc';
    await assert.rejects(
      () =>
        activateNewKey('sk-newkeydddddddddddddddddddd', {
          clientFactory: () => ({
            models: {
              list: async () => {
                throw new Error('invalid');
              },
            },
          }),
        }),
      /validation failed/i
    );
    assert.equal(getActiveKey(), 'sk-oldkeycccccccccccccccccccc');
  });

  it('successful rotation changes the active key and stores previous', async () => {
    process.env.OPENAI_API_KEY = 'sk-oldkeyeeeeeeeeeeeeeeeeeeee';
    const result = await activateNewKey('sk-newkeyffffffffffffffffffffffff', {
      clientFactory: () => ({
        models: { list: async () => ({ data: [{ id: 'gpt-test' }] }) },
      }),
    });
    assert.equal(result.success, true);
    assert.equal(getActiveKey(), 'sk-newkeyffffffffffffffffffffffff');
    assert.equal(getPreviousKey(), 'sk-oldkeyeeeeeeeeeeeeeeeeeeee');
    assert.equal(result.activeKeyFingerprint, '****ffff');
    assert.ok(!JSON.stringify(result).includes('sk-newkey'));
    assert.ok(!JSON.stringify(result).includes('sk-oldkey'));
  });

  it('status and prepareRotation never include raw secrets', () => {
    process.env.OPENAI_API_KEY = 'sk-secretyyyyyyyyyyyyyyyyyyyy';
    process.env.OPENAI_API_KEY_PREVIOUS = 'sk-secretxxxxxxxxxxxxxxxxxxxx';
    setRuntimeKeys({
      active: process.env.OPENAI_API_KEY,
      previous: process.env.OPENAI_API_KEY_PREVIOUS,
    });
    const status = getRotationStatus();
    const prep = prepareRotation();
    const blob = JSON.stringify({ status, prep });
    assert.ok(!blob.includes('sk-secrety'));
    assert.ok(!blob.includes('sk-secretx'));
    assert.equal(status.activeKeyFingerprint, '****yyyy');
  });

  it('blocks concurrent rotations with a file lock', async () => {
    process.env.OPENAI_API_KEY = 'sk-oldkeygggggggggggggggggggg';

    let releaseSecond;
    const gate = new Promise((resolve) => {
      releaseSecond = resolve;
    });

    const slowFactory = () => ({
      models: {
        list: async () => {
          await gate;
          return { data: [{ id: 'gpt-test' }] };
        },
      },
    });

    const first = activateNewKey('sk-newkeyhhhhhhhhhhhhhhhhhhhh', { clientFactory: slowFactory });
    // Give first call time to acquire the lock
    await new Promise((r) => setTimeout(r, 20));

    await assert.rejects(
      () =>
        activateNewKey('sk-newkeyiiiiiiiiiiiiiiiiiiii', {
          clientFactory: () => ({
            models: { list: async () => ({ data: [{ id: 'gpt-test' }] }) },
          }),
        }),
      /already in progress/i
    );

    releaseSecond();
    const result = await first;
    assert.equal(result.success, true);
  });
});

describe('logging safety', () => {
  it('fingerprint helper never returns enough material to rebuild the key', () => {
    const key = 'sk-proj-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcd';
    const fp = fingerprintKey(key);
    assert.match(fp, /^\*{4}.{1,4}$/);
    assert.equal(fp, `****${key.slice(-4)}`);
    assert.ok(!fp.startsWith('sk-'));
    assert.ok(fp.length <= 8);
  });
});

// silence unused mock import if linted
void mock;
