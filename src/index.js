/**
 * pulse-js — PULSE Protocol for JavaScript
 * Semantic messaging standard for AI and system interoperability
 *
 * Works in Node.js 18+ and modern browsers.
 *
 * @example
 * import { PulseMessage, PulseClient, PulseServer } from 'pulse-js';
 *
 * const msg = new PulseMessage({ action: 'ACT.QUERY.DATA', params: { query: 'hello' } });
 * console.log(msg.toString());
 */

export { PulseMessage, PulseError } from './message.js';
export { PulseClient } from './client.js';
export { PulseServer } from './server.js';
export { validate } from './validator.js';
export { sign, verify, checkReplay } from './security.js';
export { VOCABULARY, isValidConcept, getCategory, suggest } from './vocabulary.js';

export const VERSION = '0.1.0';
