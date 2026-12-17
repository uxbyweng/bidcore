import { describe, expect, it } from 'vitest';
import { isActiveLink } from './nav';

describe('isActiveLink', () => {
  it('marks Auctions on the home page', () => {
    expect(isActiveLink('/', '/')).toBe(true);
  });

  it('marks Auctions on an auction detail page', () => {
    expect(isActiveLink('/auctions/abc-123', '/')).toBe(true);
  });

  it('does not mark Auctions on the new listing page', () => {
    expect(isActiveLink('/auctions/new', '/')).toBe(false);
  });

  it('marks New listing on the new listing page', () => {
    expect(isActiveLink('/auctions/new', '/auctions/new')).toBe(true);
  });

  it('marks My bids only on its own page', () => {
    expect(isActiveLink('/my-bids', '/my-bids')).toBe(true);
    expect(isActiveLink('/', '/my-bids')).toBe(false);
  });
});
