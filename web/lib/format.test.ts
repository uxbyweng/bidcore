import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatPrice,
  formatTimeLeft,
  formatTimeLeftShort,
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

describe('formatTimeLeftShort', () => {
  // hilfsfunktion: tage, stunden, minuten, sekunden -> millisekunden
  function toMs(days: number, hours: number, minutes: number, seconds: number) {
    return (days * 86400 + hours * 3600 + minutes * 60 + seconds) * 1000;
  }

  it('shows only days when the hours are zero', () => {
    expect(formatTimeLeftShort(toMs(3, 0, 0, 0))).toBe('3d');
  });

  it('shows days and hours, without minutes', () => {
    expect(formatTimeLeftShort(toMs(1, 6, 30, 0))).toBe('1d 6h');
  });

  it('shows hours and minutes under a day', () => {
    expect(formatTimeLeftShort(toMs(0, 2, 14, 59))).toBe('2h 14m');
  });

  it('shows only minutes under an hour and rounds down', () => {
    expect(formatTimeLeftShort(toMs(0, 0, 18, 59))).toBe('18m');
  });

  it('shows "< 1m" in the last minute', () => {
    expect(formatTimeLeftShort(toMs(0, 0, 0, 30))).toBe('< 1m');
  });

  it('shows "Ended" at zero and after the end', () => {
    expect(formatTimeLeftShort(0)).toBe('Ended');
    expect(formatTimeLeftShort(-5000)).toBe('Ended');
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
