import { describe, expect, it } from 'vitest';
import { getNavLinks, isActiveLink } from './nav';

describe('isActiveLink', () => {
  it('marks Auctions on the home page', () => {
    expect(isActiveLink('/', '/')).toBe(true);
  });

  it('marks Auctions on an auction detail page', () => {
    expect(isActiveLink('/auctions/abc-123', '/')).toBe(true);
  });

  it('does not mark Auctions on the sell page', () => {
    expect(isActiveLink('/auctions/new', '/')).toBe(false);
  });

  it('marks Sell an item on the sell page', () => {
    expect(isActiveLink('/auctions/new', '/auctions/new')).toBe(true);
  });

  it('marks My bids only on its own page', () => {
    expect(isActiveLink('/my-bids', '/my-bids')).toBe(true);
    expect(isActiveLink('/', '/my-bids')).toBe(false);
  });
});

describe('getNavLinks', () => {
  it('shows all links to signed-in users', () => {
    const labels = getNavLinks(true).map((link) => link.label);
    expect(labels).toEqual([
      'Auctions',
      'Watchlist',
      'My bids',
      'Sell an item',
    ]);
  });

  it('shows only public links to guests', () => {
    const labels = getNavLinks(false).map((link) => link.label);
    expect(labels).toEqual(['Auctions', 'Watchlist']);
  });
});
