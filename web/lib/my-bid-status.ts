// text und color für status-badges "my bids"

import type { MyBidStatus } from './types';

type StatusBadge = {
  label: string;
  className: string; // tailwind-klassen für farbe
};

// passendes badge zum status holen
export function getStatusBadge(status: MyBidStatus): StatusBadge {
  if (status === 'leading') {
    return {
      label: 'Leading',
      className: 'bg-accent text-accent-foreground',
    };
  }
  if (status === 'outbid') {
    return {
      label: 'Outbid',
      className: 'border-destructive text-destructive',
    };
  }
  if (status === 'won') {
    return {
      label: 'Won',
      className: 'bg-primary text-primary-foreground',
    };
  }

  // übrig bleibt nur 'lost'
  return {
    label: 'Lost',
    className: 'bg-muted text-muted-foreground',
  };
}
