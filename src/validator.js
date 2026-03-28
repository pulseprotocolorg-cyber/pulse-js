/**
 * PULSE Protocol — MessageValidator
 * Three-stage validation: envelope → content → freshness
 */

import { isValidConcept } from './vocabulary.js';
import { checkReplay } from './security.js';
import { PulseError } from './message.js';

const REQUIRED_ENVELOPE_FIELDS = ['version', 'message_id', 'timestamp', 'nonce', 'sender'];
const VALID_TYPES = ['REQUEST', 'RESPONSE', 'ERROR', 'STATUS'];

/**
 * Validate a PULSE message object
 * @param {object} msg — plain object or PulseMessage instance
 * @param {object} [options]
 * @param {boolean} [options.checkFreshness=false] — enable replay protection check
 * @throws {PulseError} on validation failure
 */
export function validate(msg, { checkFreshness = false } = {}) {
  const obj = msg.toJSON ? msg.toJSON() : msg;

  // Stage 1: Envelope
  validateEnvelope(obj.envelope);

  // Stage 2: Content
  validateContent(obj.content, obj.type);

  // Stage 3: Freshness (optional — enable in production)
  if (checkFreshness) {
    const result = checkReplay(obj.envelope.nonce, obj.envelope.timestamp);
    if (!result.valid) {
      throw new PulseError(`Replay protection: ${result.reason}`);
    }
  }
}

function validateEnvelope(envelope) {
  if (!envelope || typeof envelope !== 'object') {
    throw new PulseError('Missing envelope');
  }

  for (const field of REQUIRED_ENVELOPE_FIELDS) {
    if (!envelope[field]) {
      throw new PulseError(`Envelope missing required field: "${field}"`);
    }
  }

  if (envelope.version !== '1.0') {
    throw new PulseError(`Unsupported PULSE version: "${envelope.version}"`);
  }

  const ts = new Date(envelope.timestamp);
  if (isNaN(ts.getTime())) {
    throw new PulseError(`Invalid timestamp format: "${envelope.timestamp}"`);
  }
}

function validateContent(content, type) {
  if (!content || typeof content !== 'object') {
    throw new PulseError('Missing content');
  }

  if (!VALID_TYPES.includes(type)) {
    throw new PulseError(`Invalid message type: "${type}"`);
  }

  if (!content.action) {
    throw new PulseError('content.action is required');
  }

  if (!isValidConcept(content.action)) {
    throw new PulseError(`Unknown action concept: "${content.action}"`);
  }

  if (content.object && !isValidConcept(content.object)) {
    throw new PulseError(`Unknown object concept: "${content.object}"`);
  }
}
