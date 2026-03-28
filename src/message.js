/**
 * PULSE Protocol — PulseMessage
 * Core message class. Works in Node.js 18+ and modern browsers.
 */

import { isValidConcept, suggest } from './vocabulary.js';
import { sign, verify } from './security.js';

const VERSION = '1.0';

export class PulseMessage {
  /**
   * Create a new PULSE message
   * @param {object} options
   * @param {string} options.action — PULSE vocabulary concept e.g. 'ACT.QUERY.DATA'
   * @param {string} [options.object] — target concept e.g. 'ENT.DATA.TEXT'
   * @param {object} [options.params] — arbitrary parameters
   * @param {string} [options.type] — REQUEST | RESPONSE | ERROR | STATUS
   * @param {string} [options.sender] — sender agent id
   * @param {string} [options.receiver] — receiver agent id
   */
  constructor({ action, object = null, params = {}, type = 'REQUEST', sender = 'pulse-js', receiver = null } = {}) {
    if (!action) throw new PulseError('action is required');
    if (!isValidConcept(action)) {
      const hints = suggest(action);
      throw new PulseError(
        `Unknown concept: "${action}".${hints.length ? ` Did you mean: ${hints.join(', ')}?` : ''}`
      );
    }
    if (object && !isValidConcept(object)) {
      throw new PulseError(`Unknown concept: "${object}"`);
    }
    if (!['REQUEST', 'RESPONSE', 'ERROR', 'STATUS'].includes(type)) {
      throw new PulseError(`Invalid type: "${type}". Must be REQUEST | RESPONSE | ERROR | STATUS`);
    }

    this.envelope = {
      version: VERSION,
      message_id: generateId(),
      timestamp: new Date().toISOString(),
      nonce: generateNonce(),
      sender,
      receiver,
      signature: null,
    };
    this.type = type;
    this.content = { action, object, params };
  }

  /**
   * Serialize to plain JSON object
   * @returns {object}
   */
  toJSON() {
    return {
      envelope: { ...this.envelope },
      type: this.type,
      content: { ...this.content },
    };
  }

  /**
   * Serialize to JSON string
   * @returns {string}
   */
  toString() {
    return JSON.stringify(this.toJSON());
  }

  /**
   * Sign the message with a secret key
   * @param {string} secret
   * @returns {Promise<PulseMessage>} this (chainable)
   */
  async signWith(secret) {
    const payload = this.toJSON();
    this.envelope.signature = await sign(payload, secret);
    return this;
  }

  /**
   * Verify the message signature
   * @param {string} secret
   * @returns {Promise<boolean>}
   */
  async verifyWith(secret) {
    return verify(this.toJSON(), secret);
  }

  /**
   * Create a response to this message
   * @param {string} action — response action concept
   * @param {object} params — response parameters
   * @returns {PulseMessage}
   */
  reply(action, params = {}) {
    const response = new PulseMessage({
      action,
      params,
      type: 'RESPONSE',
      sender: this.envelope.receiver,
      receiver: this.envelope.sender,
    });
    response.content.in_reply_to = this.envelope.message_id;
    return response;
  }

  /**
   * Parse a JSON object or string into a PulseMessage
   * @param {object|string} data
   * @returns {PulseMessage}
   */
  static from(data) {
    const obj = typeof data === 'string' ? JSON.parse(data) : data;

    if (!obj.envelope || !obj.content || !obj.type) {
      throw new PulseError('Invalid PULSE message: missing envelope, content, or type');
    }

    const msg = new PulseMessage({
      action: obj.content.action,
      object: obj.content.object,
      params: obj.content.params || {},
      type: obj.type,
      sender: obj.envelope.sender,
      receiver: obj.envelope.receiver,
    });

    // Restore original envelope (preserve message_id, nonce, signature etc.)
    msg.envelope = { ...obj.envelope };
    msg.content = { ...obj.content };

    return msg;
  }
}

export class PulseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PulseError';
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateId() {
  // Works in Node.js 18+ and browsers
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function generateNonce() {
  const arr = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * 256 | 0;
  }
  return [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
}
