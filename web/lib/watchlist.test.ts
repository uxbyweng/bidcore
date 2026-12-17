import { describe, expect, it } from 'vitest';
import { toggleId } from './watchlist';

describe('toggleId', () => {
  it('adds an id that is not in the list', () => {
    expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
  });

  it('removes an id that is already in the list', () => {
    expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('works with an empty list', () => {
    expect(toggleId([], 'a')).toEqual(['a']);
  });

  it('does not change the original list', () => {
    const ids = ['a'];
    toggleId(ids, 'b');
    expect(ids).toEqual(['a']);
  });
});
