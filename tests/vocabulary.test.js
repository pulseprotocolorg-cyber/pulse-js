import { VOCABULARY, isValidConcept, getCategory, suggest } from '../src/vocabulary.js';

describe('Vocabulary', () => {
  test('has at least 100 concepts', () => {
    expect(VOCABULARY.size).toBeGreaterThanOrEqual(100);
  });

  test('validates known concepts', () => {
    expect(isValidConcept('ACT.QUERY.DATA')).toBe(true);
    expect(isValidConcept('ENT.AGENT.AI')).toBe(true);
    expect(isValidConcept('META.STATUS.SUCCESS')).toBe(true);
    expect(isValidConcept('ACT.VOTE')).toBe(true);
    expect(isValidConcept('ENT.BALLOT')).toBe(true);
  });

  test('rejects unknown concepts', () => {
    expect(isValidConcept('FAKE.CONCEPT')).toBe(false);
    expect(isValidConcept('ACT')).toBe(false);
    expect(isValidConcept('')).toBe(false);
    expect(isValidConcept('act.query.data')).toBe(false); // case sensitive
  });

  test('getCategory returns correct subset', () => {
    const acts = getCategory('ACT');
    expect(acts.length).toBeGreaterThan(0);
    expect(acts.every(c => c.startsWith('ACT.'))).toBe(true);
  });

  test('suggest returns hints for partial input', () => {
    const hints = suggest('QUERY');
    expect(hints.length).toBeGreaterThan(0);
  });

  test('all categories present', () => {
    const categories = ['ACT', 'ENT', 'PROP', 'META', 'REL', 'LOG', 'TIME', 'DATA', 'MATH'];
    for (const cat of categories) {
      expect(getCategory(cat).length).toBeGreaterThan(0);
    }
  });
});
