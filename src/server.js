/**
 * PULSE Protocol — PulseServer
 * HTTP server that receives PULSE messages. Node.js only.
 */

import { createServer } from 'http';
import { PulseMessage, PulseError } from './message.js';
import { validate } from './validator.js';
import { verify } from './security.js';

export class PulseServer {
  /**
   * @param {object} options
   * @param {number} [options.port=8888]
   * @param {string} [options.host='0.0.0.0']
   * @param {string} [options.secret] — if set, verifies HMAC signatures
   * @param {boolean} [options.checkFreshness=false] — enable replay protection
   * @param {Function} [options.onMessage] — async (msg, respond) => void
   * @param {Function} [options.onError] — (err, req, res) => void
   */
  constructor({
    port = 8888,
    host = '0.0.0.0',
    secret = null,
    checkFreshness = false,
    onMessage = null,
    onError = null,
  } = {}) {
    this.port = port;
    this.host = host;
    this.secret = secret;
    this.checkFreshness = checkFreshness;
    this.onMessage = onMessage;
    this.onError = onError;
    this._server = null;
    this._handlers = new Map(); // action → handler
  }

  /**
   * Register a handler for a specific PULSE action
   * @param {string} action — e.g. 'ACT.QUERY.DATA'
   * @param {Function} handler — async (msg) => responseParams
   */
  on(action, handler) {
    this._handlers.set(action, handler);
    return this;
  }

  /**
   * Start the server
   * @returns {Promise<void>}
   */
  start() {
    return new Promise((resolve, reject) => {
      this._server = createServer((req, res) => this._handle(req, res));
      this._server.on('error', reject);
      this._server.listen(this.port, this.host, () => {
        console.log(`PULSE Server listening on http://${this.host}:${this.port}/pulse`);
        resolve();
      });
    });
  }

  /**
   * Stop the server
   * @returns {Promise<void>}
   */
  stop() {
    return new Promise((resolve, reject) => {
      if (!this._server) return resolve();
      this._server.close(err => err ? reject(err) : resolve());
    });
  }

  // ─── Internal ──────────────────────────────────────────────────────────────

  async _handle(req, res) {
    // Health check
    if (req.method === 'GET' && req.url === '/health') {
      return this._json(res, 200, { status: 'ok', protocol: 'PULSE', version: '1.0' });
    }

    if (req.method !== 'POST' || req.url !== '/pulse') {
      return this._json(res, 404, { error: 'Use POST /pulse' });
    }

    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        const msg = PulseMessage.from(data);

        // Validate
        validate(msg, { checkFreshness: this.checkFreshness });

        // Verify signature if secret provided
        if (this.secret) {
          const valid = await verify(msg.toJSON(), this.secret);
          if (!valid) {
            return this._json(res, 401, { error: 'Invalid signature' });
          }
        }

        // Auto-handle PING
        if (msg.content.action === 'META.PING') {
          const pong = msg.reply('META.PONG', { status: 'ok' });
          return this._json(res, 200, pong.toJSON());
        }

        // Route to registered handler
        const handler = this._handlers.get(msg.content.action);
        if (handler) {
          const result = await handler(msg);
          const response = msg.reply('ACT.RESPOND', result || {});
          return this._json(res, 200, response.toJSON());
        }

        // Custom onMessage callback
        if (this.onMessage) {
          const respond = (action, params) => {
            const response = msg.reply(action, params);
            this._json(res, 200, response.toJSON());
          };
          await this.onMessage(msg, respond);
          return;
        }

        // No handler — acknowledge receipt
        const ack = msg.reply('META.ACK', { received: true });
        this._json(res, 200, ack.toJSON());

      } catch (err) {
        if (this.onError) this.onError(err, req, res);
        const status = err instanceof PulseError ? 400 : 500;
        this._json(res, status, { error: err.message });
      }
    });
  }

  _json(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  }
}
