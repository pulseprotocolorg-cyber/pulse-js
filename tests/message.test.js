import { PulseMessage, PulseError } from '../src/message.js';

describe('PulseMessage', () => {
  test('creates message with required fields', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    expect(msg.envelope.version).toBe('1.0');
    expect(msg.envelope.message_id).toBeTruthy();
    expect(msg.envelope.timestamp).toBeTruthy();
    expect(msg.envelope.nonce).toBeTruthy();
    expect(msg.type).toBe('REQUEST');
    expect(msg.content.action).toBe('ACT.QUERY.DATA');
  });

  test('throws on missing action', () => {
    expect(() => new PulseMessage({})).toThrow(PulseError);
  });

  test('throws on invalid concept', () => {
    expect(() => new PulseMessage({ action: 'INVALID.CONCEPT' })).toThrow(PulseError);
  });

  test('throws on invalid type', () => {
    expect(() => new PulseMessage({ action: 'ACT.QUERY.DATA', type: 'UNKNOWN' })).toThrow(PulseError);
  });

  test('serializes to JSON object', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA', params: { q: 'test' } });
    const obj = msg.toJSON();
    expect(obj.envelope).toBeDefined();
    expect(obj.type).toBe('REQUEST');
    expect(obj.content.action).toBe('ACT.QUERY.DATA');
    expect(obj.content.params.q).toBe('test');
  });

  test('serializes to JSON string', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    const str = msg.toString();
    expect(() => JSON.parse(str)).not.toThrow();
  });

  test('parses from JSON object', () => {
    const original = new PulseMessage({ action: 'ACT.GENERATE.TEXT', params: { prompt: 'hello' } });
    const parsed = PulseMessage.from(original.toJSON());
    expect(parsed.content.action).toBe('ACT.GENERATE.TEXT');
    expect(parsed.content.params.prompt).toBe('hello');
    expect(parsed.envelope.message_id).toBe(original.envelope.message_id);
  });

  test('parses from JSON string', () => {
    const original = new PulseMessage({ action: 'ACT.RESPOND' });
    const parsed = PulseMessage.from(original.toString());
    expect(parsed.content.action).toBe('ACT.RESPOND');
  });

  test('throws on invalid JSON structure', () => {
    expect(() => PulseMessage.from({ bad: 'data' })).toThrow(PulseError);
  });

  test('creates reply message', () => {
    const request = new PulseMessage({
      action: 'ACT.QUERY.DATA',
      sender: 'agent-a',
      receiver: 'agent-b',
    });
    const reply = request.reply('ACT.RESPOND', { result: 42 });
    expect(reply.type).toBe('RESPONSE');
    expect(reply.envelope.sender).toBe('agent-b');
    expect(reply.envelope.receiver).toBe('agent-a');
    expect(reply.content.in_reply_to).toBe(request.envelope.message_id);
    expect(reply.content.params.result).toBe(42);
  });

  test('signs and verifies message', async () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    await msg.signWith('my-secret');
    expect(msg.envelope.signature).toBeTruthy();
    const valid = await msg.verifyWith('my-secret');
    expect(valid).toBe(true);
  });

  test('rejects tampered message', async () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    await msg.signWith('my-secret');
    msg.content.params.injected = 'evil';
    const valid = await msg.verifyWith('my-secret');
    expect(valid).toBe(false);
  });

  test('rejects wrong secret', async () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    await msg.signWith('correct-secret');
    const valid = await msg.verifyWith('wrong-secret');
    expect(valid).toBe(false);
  });

  test('supports all valid message types', () => {
    for (const type of ['REQUEST', 'RESPONSE', 'ERROR', 'STATUS']) {
      expect(() => new PulseMessage({ action: 'ACT.QUERY.DATA', type })).not.toThrow();
    }
  });

  test('message_id is unique per message', () => {
    const a = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    const b = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    expect(a.envelope.message_id).not.toBe(b.envelope.message_id);
  });
});
