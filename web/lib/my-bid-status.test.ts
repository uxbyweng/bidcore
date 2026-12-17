import { describe, expect, it } from 'vitest';
import { getStatusBadge } from './my-bid-status';

describe('getStatusBadge', () => {
  it('shows Leading when the user has the highest bid', () => {
    expect(getStatusBadge('leading').label).toBe('Leading');
  });

  it('shows Outbid when someone else bid more', () => {
    expect(getStatusBadge('outbid').label).toBe('Outbid');
  });

  it('shows Won when the auction ended with the user on top', () => {
    expect(getStatusBadge('won').label).toBe('Won');
  });

  it('shows Lost when the auction ended with someone else on top', () => {
    expect(getStatusBadge('lost').label).toBe('Lost');
  });

  it('gives every status its own color', () => {
    const classes = [
      getStatusBadge('leading').className,
      getStatusBadge('outbid').className,
      getStatusBadge('won').className,
      getStatusBadge('lost').className,
    ];
    // ein Set entfernt doppelte werte -> 4 bleiben nur, wenn alle verschieden sind
    expect(new Set(classes).size).toBe(4);
  });
});
