/**
 * pulse-js — Example 02: Sign and Verify
 */
import { PulseMessage } from '../src/index.js';

const secret = 'my-shared-secret';

// Sender: create and sign
const msg = new PulseMessage({
  action: 'ACT.TRADE.BUY',
  params: { amount: 100, symbol: 'BTC/USDT' },
  sender: 'payment-client',
  receiver: 'payment-service',
});
await msg.signWith(secret);
console.log('Signed message:');
console.log('  signature:', msg.envelope.signature.slice(0, 20) + '...');

// Receiver: verify
const received = PulseMessage.from(msg.toString());
const valid = await received.verifyWith(secret);
console.log('\nVerification result:', valid); // true

// Tampered message fails
received.content.params.amount = 9999;
const tampered = await received.verifyWith(secret);
console.log('Tampered message:', tampered); // false

// Wrong secret fails
const wrongKey = await msg.verifyWith('wrong-secret');
console.log('Wrong secret:', wrongKey); // false
