/**
 * PULSE Protocol Security
 * HMAC-SHA256 signing + replay protection
 * Works in Node.js 18+ and modern browsers (Web Crypto API)
 */

const nonceCache = new Map(); // nonce → timestamp
const REPLAY_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Sign a PULSE message payload with HMAC-SHA256
 * @param {object} payload — full message object (signature field will be excluded)
 * @param {string} secret — shared secret key
 * @returns {Promise<string>} hex signature
 */
export async function sign(payload, secret) {
  const { envelope, ...rest } = payload;
  const { signature: _sig, ...envelopeWithoutSig } = envelope || {};
  const unsigned = { ...rest, envelope: envelopeWithoutSig };
  const data = JSON.stringify(unsigned, sortKeys);
  return hmacHex(data, secret);
}

/**
 * Verify a PULSE message signature
 * @param {object} payload
 * @param {string} secret
 * @returns {Promise<boolean>}
 */
export async function verify(payload, secret) {
  const { envelope, ...rest } = payload;
  const { signature, ...envelopeWithoutSig } = envelope || {};
  if (!signature) return false;
  const unsigned = { ...rest, envelope: envelopeWithoutSig };
  const data = JSON.stringify(unsigned, sortKeys);
  const expected = await hmacHex(data, secret);
  return timingSafeEqual(signature, expected);
}

/**
 * Check replay attack protection
 * @param {string} nonce
 * @param {string} timestamp — ISO string
 * @returns {{ valid: boolean, reason?: string }}
 */
export function checkReplay(nonce, timestamp) {
  const msgTime = new Date(timestamp).getTime();
  const now = Date.now();

  if (isNaN(msgTime)) {
    return { valid: false, reason: 'Invalid timestamp format' };
  }

  if (Math.abs(now - msgTime) > REPLAY_WINDOW_MS) {
    return { valid: false, reason: 'Message timestamp outside 5-minute window' };
  }

  if (nonceCache.has(nonce)) {
    return { valid: false, reason: 'Duplicate nonce — replay attack detected' };
  }

  // Store nonce and clean up expired entries
  nonceCache.set(nonce, msgTime);
  cleanNonceCache();

  return { valid: true };
}

// ─── Internal helpers ────────────────────────────────────────────────────────

async function hmacHex(data, secret) {
  const crypto = getCrypto();
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return bufferToHex(sig);
}

function bufferToHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function sortKeys(_key, value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).sort());
  }
  return value;
}

function cleanNonceCache() {
  const cutoff = Date.now() - REPLAY_WINDOW_MS;
  for (const [nonce, ts] of nonceCache) {
    if (ts < cutoff) nonceCache.delete(nonce);
  }
  // Cap size at 10,000 entries
  if (nonceCache.size > 10000) {
    const oldest = [...nonceCache.entries()]
      .sort((a, b) => a[1] - b[1])
      .slice(0, nonceCache.size - 10000);
    for (const [nonce] of oldest) nonceCache.delete(nonce);
  }
}

function getCrypto() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto;
  }
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    return window.crypto;
  }
  throw new Error('Web Crypto API not available. Use Node.js 18+ or a modern browser.');
}
