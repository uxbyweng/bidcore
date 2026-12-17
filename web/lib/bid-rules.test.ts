import { describe, expect, it } from 'vitest';
import { checkBid, getBidErrorMessage, getMinimumBid } from './bid-rules';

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

describe('getBidErrorMessage', () => {
  it('explains an expired session', () => {
    expect(getBidErrorMessage(401, 'Unauthorized')).toBe(
      'Your session has expired. Please sign in again',
    );
  });

  it('explains a bid on your own auction', () => {
    expect(getBidErrorMessage(403, 'Forbidden')).toBe(
      "You can't bid on your own auction",
    );
  });

  it('explains a missing auction', () => {
    expect(getBidErrorMessage(404, 'Auction not found')).toBe(
      'This auction no longer exists',
    );
  });

  it('shows the api message for a bid that is too low', () => {
    const apiMessage = 'Bid must be higher than the current highest bid';
    expect(getBidErrorMessage(409, apiMessage)).toBe(apiMessage);
  });

  it('shows the api message for an ended auction', () => {
    const apiMessage = 'This auction has already ended';
    expect(getBidErrorMessage(409, apiMessage)).toBe(apiMessage);
  });

  it('falls back to a general message for unknown errors', () => {
    expect(getBidErrorMessage(500, 'Internal Server Error')).toBe(
      'Could not place your bid. Please try again later',
    );
  });
});
