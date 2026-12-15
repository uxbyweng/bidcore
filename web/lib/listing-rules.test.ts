import { describe, expect, it } from 'vitest';
import { checkEndDate, checkPrice, checkText } from './listing-rules';

describe('checkText', () => {
  it('accepts normal text', () => {
    expect(checkText('Vintage camera', 'Title', 120)).toBe(true);
  });

  it('rejects empty text', () => {
    expect(checkText('', 'Title', 120)).toBe('Title is required');
  });

  it('rejects text with only spaces', () => {
    expect(checkText('   ', 'Title', 120)).toBe('Title is required');
  });

  it('accepts text with exactly the max length', () => {
    expect(checkText('a'.repeat(120), 'Title', 120)).toBe(true);
  });

  it('rejects text that is too long', () => {
    expect(checkText('a'.repeat(121), 'Title', 120)).toBe(
      'Title can be at most 120 characters',
    );
  });
});

describe('checkPrice', () => {
  it('accepts whole euros', () => {
    expect(checkPrice('20')).toBe(true);
  });

  it('accepts a dot or a comma with cents', () => {
    expect(checkPrice('19.99')).toBe(true);
    expect(checkPrice('19,99')).toBe(true);
  });

  it('rejects an empty price', () => {
    expect(checkPrice('')).toBe('Starting price is required');
  });

  it('rejects more than two decimals, letters and negative numbers', () => {
    expect(checkPrice('19.999')).toBe('Enter a price like 19.99');
    expect(checkPrice('abc')).toBe('Enter a price like 19.99');
    expect(checkPrice('-5')).toBe('Enter a price like 19.99');
  });

  it('rejects zero', () => {
    expect(checkPrice('0')).toBe('Starting price must be at least €0.01');
    expect(checkPrice('0.00')).toBe('Starting price must be at least €0.01');
  });
});

describe('checkEndDate', () => {
  // feste "jetzt"-zeit, damit der test nicht vom heutigen datum abhängt
  const now = new Date('2026-12-15T12:00');

  it('accepts an empty end date', () => {
    expect(checkEndDate('', now)).toBe(true);
  });

  it('accepts a date in the future', () => {
    expect(checkEndDate('2026-12-16T12:00', now)).toBe(true);
  });

  it('rejects a date in the past', () => {
    expect(checkEndDate('2026-12-14T12:00', now)).toBe(
      'End date must be in the future',
    );
  });

  it('rejects the current time', () => {
    expect(checkEndDate('2026-12-15T12:00', now)).toBe(
      'End date must be in the future',
    );
  });

  it('rejects an invalid date', () => {
    expect(checkEndDate('not-a-date', now)).toBe('Enter a valid date');
  });
});
