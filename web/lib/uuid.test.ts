import { describe, expect, it } from 'vitest';
import { isUuid } from './uuid';

describe('isUuid', () => {
  it('accepts a valid uuid', () => {
    expect(isUuid('cd168968-f09d-4062-a8ee-b52c13a3ef50')).toBe(true);
  });

  it('rejects random text', () => {
    expect(isUuid('abc')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isUuid('')).toBe(false);
  });

  it('rejects a uuid with extra characters', () => {
    expect(isUuid('cd168968-f09d-4062-a8ee-b52c13a3ef50x')).toBe(false);
  });
});
