/**
 * PULSE Protocol — PulseClient
 * Send PULSE messages over HTTP. Uses fetch (Node 18+ / browsers).
 */

import { PulseMessage, PulseError } from './message.js';
import { validate } from './validator.js';

export class PulseClient {
  /**
   * @param {object} options
   * @param {string} options.endpoint — base URL e.g. 'http://localhost:8888'
   * @param {string} [options.sender] — sender agent id
   * @param {string} [options.secret] — optional HMAC secret for signing
   * @param {number} [options.timeout] — request timeout in ms (default 10000)
   */
  constructor({ endpoint, sender = 'pulse-js-client', secret = null, timeout = 10000 } = {}) {
    if (!endpoint) throw new PulseError('endpoint is required');
    this.endpoint = endpoint.replace(/\/$/, '');
    this.sender = sender;
    this.secret = secret;
    this.timeout = timeout;
  }

  /**
   * Send a PULSE message and return the response message
   * @param {string} action — PULSE concept
   * @param {object} [params] — message parameters
   * @param {object} [options]
   * @param {string} [options.object] — target concept
   * @param {string} [options.receiver] — receiver agent id
   * @returns {Promise<PulseMessage>}
   */
  async send(action, params = {}, { object = null, receiver = null } = {}) {
    const msg = new PulseMessage({
      action,
      object,
      params,
      sender: this.sender,
      receiver,
    });

    if (this.secret) {
      await msg.signWith(this.secret);
    }

    validate(msg);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.endpoint}/pulse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: msg.toString(),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new PulseError(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return PulseMessage.from(data);
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new PulseError(`Request timeout after ${this.timeout}ms`);
      }
      if (err instanceof PulseError) throw err;
      throw new PulseError(`Network error: ${err.message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Ping a PULSE server
   * @returns {Promise<boolean>}
   */
  async ping() {
    try {
      const response = await this.send('META.PING');
      return response.content.action === 'META.PONG';
    } catch {
      return false;
    }
  }
}
