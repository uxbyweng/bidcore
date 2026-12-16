// prüfregeln für gebote im formular

import { formatPrice } from '@/lib/format';
import { PRICE_PATTERN, toCents } from '@/lib/listing-rules';

// preis-daten einer auktion
type PriceInfo = {
  bidCount: number;
  startingPriceInCents: number;
  currentPriceInCents: number;
};

// kleinstes erlaubtes gebot in cent
// ohne gebote: startpreis
// sonst: aktueller preis + 1 cent
export function getMinimumBid(auction: PriceInfo): number {
  if (auction.bidCount === 0) {
    return auction.startingPriceInCents;
  }
  return auction.currentPriceInCents + 1;
}

// gebot aus formular checken: true = ok, text = fehler
export function checkBid(value: string, minimumInCents: number): true | string {
  const text = value.trim();

  if (text === '') {
    return 'Enter your bid';
  }

  if (!PRICE_PATTERN.test(text)) {
    return 'Enter an amount like 19.99';
  }

  if (toCents(text) < minimumInCents) {
    return 'Your bid must be at least ' + formatPrice(minimumInCents);
  }
  return true;
}
