import OpenAI from 'openai';
import { getActiveKey, hasActiveKey } from './openaiKeyProvider.js';

let client = null;
let clientKeyFingerprint = null;

function keyIdentity(key) {
  return key || '';
}

/** Shared OpenAI client bound to the current active key. */
export function getOpenAI() {
  const apiKey = getActiveKey();
  if (!apiKey) {
    throw new Error('OpenAI API key is not configured on the server.');
  }

  if (!client || clientKeyFingerprint !== keyIdentity(apiKey)) {
    client = new OpenAI({ apiKey });
    clientKeyFingerprint = keyIdentity(apiKey);
  }

  return client;
}

export function resetOpenAIClient() {
  client = null;
  clientKeyFingerprint = null;
}

export function requireOpenAIKey(res) {
  if (!hasActiveKey()) {
    res.status(500).json({ error: 'OpenAI API key is not configured on the server.' });
    return false;
  }
  return true;
}
