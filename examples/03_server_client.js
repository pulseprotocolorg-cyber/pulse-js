/**
 * pulse-js — Example 03: Server + Client
 * Run a PULSE server and send it a message
 */

import { PulseServer, PulseClient } from '../src/index.js';

// Start server
const server = new PulseServer({ port: 8888 });

server.on('ACT.QUERY.DATA', async (msg) => {
  console.log('Server received:', msg.content.action, msg.content.params);
  return { result: 'Hello from PULSE server!', echo: msg.content.params };
});

await server.start();

// Send message from client
const client = new PulseClient({
  endpoint: 'http://localhost:8888',
  sender: 'js-client',
});

const alive = await client.ping();
console.log('Server alive:', alive); // true

const response = await client.send('ACT.QUERY.DATA', { query: 'test' });
console.log('Response action:', response.content.action);
console.log('Response params:', response.content.params);

await server.stop();
console.log('Done.');
