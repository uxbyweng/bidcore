import { describe, expect, it } from 'vitest';
import { formatDate, formatPrice } from './format';

describe('formatPrice', () => {
  it('turns cents into euros with two decimals', () => {
    expect(formatPrice(13500)).toBe('€135.00');
  });

  it('keeps the cents', () => {
    expect(formatPrice(1999)).toBe('€19.99');
  });

  it('shows zero as €0.00', () => {
    expect(formatPrice(0)).toBe('€0.00');
  });

  it('adds a thousands separator', () => {
    expect(formatPrice(125000)).toBe('€1,250.00');
  });
});

describe('formatDate', () => {
  it('shows month, day and year', () => {
    expect(formatDate('2026-12-17T12:12:37.703Z')).toContain('Dec 17, 2026');
  });
});
