import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatPrice,
  formatTimeLeft,
  truncateText,
} from './format';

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

describe('formatTimeLeft', () => {
  it('shows days, hours, minutes and seconds', () => {
    // 2 tage + 4 stunden + 12 minuten + 5 sekunden
    const ms = (2 * 86400 + 4 * 3600 + 12 * 60 + 5) * 1000;
    expect(formatTimeLeft(ms)).toBe('2d 4h 12m 05s');
  });

  it('leaves out days when there are none', () => {
    expect(formatTimeLeft((3 * 3600 + 7) * 1000)).toBe('3h 0m 07s');
  });

  it('shows only minutes and seconds under an hour', () => {
    expect(formatTimeLeft(65 * 1000)).toBe('1m 05s');
  });
});

describe('truncateText', () => {
  it('keeps short text', () => {
    expect(truncateText('karsten', 12)).toBe('karsten');
  });

  it('keeps text with exactly the max length', () => {
    expect(truncateText('retro_rita12', 12)).toBe('retro_rita12');
  });

  it('cuts after the max length and adds an ellipsis', () => {
    expect(truncateText('pixel_pete_the_collector', 12)).toBe('pixel_pete_t…');
  });
});
