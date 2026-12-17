import { describe, expect, it } from 'vitest';
import { toggleId } from './watchlist';
import { removeIds, toggleId } from './watchlist';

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

describe('removeIds', () => {
  it('removes every listed id', () => {
    expect(removeIds(['a', 'b', 'c'], ['a', 'c'])).toEqual(['b']);
  });

  it('ignores ids that are not in the list', () => {
    expect(removeIds(['a'], ['x'])).toEqual(['a']);
  });

  it('keeps the list when nothing is removed', () => {
    expect(removeIds(['a', 'b'], [])).toEqual(['a', 'b']);
  });
});
