import { describe, expect, it } from 'vitest';
import { getNextTheme, parseTheme } from './theme';

describe('parseTheme', () => {
  it('returns light for "light"', () => {
    expect(parseTheme('light')).toBe('light');
  });

  it('returns dark for "dark"', () => {
    expect(parseTheme('dark')).toBe('dark');
  });

  it('falls back to dark when nothing is stored', () => {
    expect(parseTheme(null)).toBe('dark');
    expect(parseTheme(undefined)).toBe('dark');
  });

  it('falls back to dark for unknown values', () => {
    expect(parseTheme('purple')).toBe('dark');
  });
});

describe('getNextTheme', () => {
  it('switches dark to light', () => {
    expect(getNextTheme('dark')).toBe('light');
  });

  it('switches light to dark', () => {
    expect(getNextTheme('light')).toBe('dark');
  });
});
