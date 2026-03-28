/**
 * pulse-js — Example 01: Hello World
 */
import { PulseMessage, isValidConcept, suggest } from '../src/index.js';

const msg = new PulseMessage({
  action: 'ACT.QUERY.DATA',
  params: { query: 'Hello, PULSE World!' },
  sender: 'my-app',
  receiver: 'ai-service',
});

console.log('=== PULSE Message ===');
console.log(JSON.stringify(msg.toJSON(), null, 2));

const json = msg.toString();
const restored = PulseMessage.from(json);
console.log('\nRound-trip OK:', msg.envelope.message_id === restored.envelope.message_id);

console.log('\nVocabulary:');
console.log('  isValidConcept("ACT.QUERY.DATA"):', isValidConcept('ACT.QUERY.DATA'));
console.log('  suggest("QUERY"):', suggest('QUERY'));
