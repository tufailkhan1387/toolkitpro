#!/usr/bin/env node
/**
 * Manual OpenAI API key rotation helper.
 *
 * Usage:
 *   OPENAI_API_KEY_NEW=sk-... npm run rotate:openai-key
 *
 * Does not print full secrets. Does not write secrets to disk.
 * After success, persist OPENAI_API_KEY / OPENAI_API_KEY_PREVIOUS in your secret manager and restart.
 */
import 'dotenv/config';
import { activateNewKey, prepareRotation, getRotationStatus } from '../services/openaiKeyRotationService.js';

async function main() {
  const candidate = process.env.OPENAI_API_KEY_NEW;
  if (!candidate) {
    console.error('Missing OPENAI_API_KEY_NEW. Create a key in the OpenAI dashboard, then run:');
    console.error('  OPENAI_API_KEY_NEW=sk-... npm run rotate:openai-key');
    console.error('\nPreparation checklist:');
    console.log(JSON.stringify(prepareRotation(), null, 2));
    process.exit(1);
  }

  try {
    const result = await activateNewKey(candidate);
    console.log(JSON.stringify(result, null, 2));
    console.log('\nNext steps:');
    console.log('1. Set OPENAI_API_KEY to the NEW key in production secrets / .env');
    console.log('2. Set OPENAI_API_KEY_PREVIOUS to the OLD key (transition/rollback only)');
    console.log('3. Restart all server instances');
    console.log('4. After the transition window, revoke the previous key in OpenAI dashboard');
    console.log('\nCurrent status:');
    console.log(JSON.stringify(getRotationStatus(), null, 2));
  } catch (err) {
    console.error('Rotation failed:', err.code || 'ERROR', err.message);
    console.error('Active key was NOT changed.');
    process.exit(1);
  }
}

main();
