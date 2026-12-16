import { describe, expect, it } from 'vitest';
import { checkBid, getMinimumBid } from './bid-rules';

describe('getMinimumBid', () => {
  it('returns the starting price when there are no bids', () => {
    const auction = {
      bidCount: 0,
      startingPriceInCents: 2000,
      currentPriceInCents: 2000,
    };
    expect(getMinimumBid(auction)).toBe(2000);
  });

  it('returns current price + 1 cent when there are bids', () => {
    const auction = {
      bidCount: 3,
      startingPriceInCents: 2000,
      currentPriceInCents: 2550,
    };
    expect(getMinimumBid(auction)).toBe(2551);
  });
});

describe('checkBid', () => {
  it('accepts a bid equal to the minimum', () => {
    expect(checkBid('20.00', 2000)).toBe(true);
  });

  it('accepts a bid above the minimum', () => {
    expect(checkBid('25', 2000)).toBe(true);
  });

  it('accepts a comma as decimal separator', () => {
    expect(checkBid('20,50', 2000)).toBe(true);
  });

  it('rejects a bid below the minimum', () => {
    expect(checkBid('19.99', 2000)).toBe('Your bid must be at least €20.00');
  });

  it('rejects an empty bid', () => {
    expect(checkBid('', 2000)).toBe('Enter your bid');
  });

  it('rejects text that is not a price', () => {
    expect(checkBid('abc', 2000)).toBe('Enter an amount like 19.99');
  });
});
