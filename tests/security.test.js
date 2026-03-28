import { sign, verify, checkReplay } from '../src/security.js';

describe('Security', () => {
  const secret = 'test-secret-key';
  const payload = {
    envelope: { version: '1.0', message_id: 'abc', timestamp: new Date().toISOString(), nonce: 'xyz', sender: 'a' },
    type: 'REQUEST',
    content: { action: 'ACT.QUERY.DATA' },
  };

  test('signs payload and returns hex string', async () => {
    const sig = await sign(payload, secret);
    expect(typeof sig).toBe('string');
    expect(sig).toMatch(/^[0-9a-f]+$/);
    expect(sig.length).toBe(64); // SHA-256 = 32 bytes = 64 hex chars
  });

  test('verify returns true for correct signature', async () => {
    const sig = await sign(payload, secret);
    const signed = { ...payload, envelope: { ...payload.envelope, signature: sig } };
    expect(await verify(signed, secret)).toBe(true);
  });

  test('verify returns false for wrong secret', async () => {
    const sig = await sign(payload, secret);
    const signed = { ...payload, envelope: { ...payload.envelope, signature: sig } };
    expect(await verify(signed, 'wrong-secret')).toBe(false);
  });

  test('verify returns false for tampered payload', async () => {
    const sig = await sign(payload, secret);
    const tampered = {
      ...payload,
      envelope: { ...payload.envelope, signature: sig },
      content: { action: 'ACT.DELETE.DATA' }, // tampered
    };
    expect(await verify(tampered, secret)).toBe(false);
  });

  test('verify returns false for missing signature', async () => {
    expect(await verify(payload, secret)).toBe(false);
  });

  test('signature excludes signature field (no circular dependency)', async () => {
    const sig1 = await sign(payload, secret);
    const withSig = { ...payload, envelope: { ...payload.envelope, signature: 'some-old-sig' } };
    const sig2 = await sign(withSig, secret);
    expect(sig1).toBe(sig2); // signature field ignored during signing
  });

  test('checkReplay accepts fresh nonce', () => {
    const nonce = 'fresh-' + Date.now() + '-' + Math.random();
    const result = checkReplay(nonce, new Date().toISOString());
    expect(result.valid).toBe(true);
  });

  test('checkReplay rejects duplicate nonce', () => {
    const nonce = 'dup-' + Date.now();
    checkReplay(nonce, new Date().toISOString());
    const result = checkReplay(nonce, new Date().toISOString());
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('replay');
  });

  test('checkReplay rejects expired timestamp', () => {
    const old = new Date(Date.now() - 10 * 60 * 1000).toISOString(); // 10 min ago
    const result = checkReplay('old-nonce-' + Math.random(), old);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('window');
  });

  test('checkReplay rejects invalid timestamp', () => {
    const result = checkReplay('nonce-bad-ts', 'not-a-date');
    expect(result.valid).toBe(false);
  });
});
