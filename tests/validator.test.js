import { PulseMessage, PulseError } from '../src/message.js';
import { validate } from '../src/validator.js';

describe('Validator', () => {
  test('passes valid message', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    expect(() => validate(msg)).not.toThrow();
  });

  test('rejects missing envelope', () => {
    expect(() => validate({ content: { action: 'ACT.QUERY.DATA' }, type: 'REQUEST' }))
      .toThrow(PulseError);
  });

  test('rejects missing action', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    const obj = msg.toJSON();
    delete obj.content.action;
    expect(() => validate(obj)).toThrow(PulseError);
  });

  test('rejects invalid version', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    const obj = msg.toJSON();
    obj.envelope.version = '9.9';
    expect(() => validate(obj)).toThrow(PulseError);
  });

  test('rejects missing required envelope fields', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA' });
    const obj = msg.toJSON();
    delete obj.envelope.nonce;
    expect(() => validate(obj)).toThrow(PulseError);
  });

  test('accepts valid object concept', () => {
    const msg = new PulseMessage({ action: 'ACT.QUERY.DATA', object: 'ENT.DATA.TEXT' });
    expect(() => validate(msg)).not.toThrow();
  });

  test('accepts all message types', () => {
    for (const type of ['REQUEST', 'RESPONSE', 'ERROR', 'STATUS']) {
      const msg = new PulseMessage({ action: 'ACT.QUERY.DATA', type });
      expect(() => validate(msg)).not.toThrow();
    }
  });
});
