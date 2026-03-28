/**
 * pulse-js — Example 03: Request / Reply Pattern
 */
import { PulseMessage } from '../src/index.js';

// Agent A sends a request
const request = new PulseMessage({
  action: 'ACT.QUERY.DATA',
  sender: 'frontend',
  receiver: 'data-service',
  params: { symbol: 'BTC/USDT' },
});
console.log('Request from:', request.envelope.sender, '→', request.envelope.receiver);

// Agent B creates a reply (envelope routing is automatic)
const response = request.reply('ACT.RESPOND', { price: 83000, symbol: 'BTC/USDT' });
console.log('Response from:', response.envelope.sender, '→', response.envelope.receiver);
console.log('Type:', response.type);
console.log('in_reply_to:', response.content.in_reply_to);
console.log('Price:', response.content.params.price);

// Verify the reply links back to original request
console.log('\nLinks to original:', response.content.in_reply_to === request.envelope.message_id);
