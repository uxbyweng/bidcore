'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, placeBid } from '@/lib/api';
import { getBidErrorMessage } from '@/lib/bid-rules';
import { PRICE_PATTERN, toCents } from '@/lib/listing-rules';

// error null = gebot hat geklappt
export type BidResult = {
  error: string | null;
};

export async function submitBid(
  auctionId: string,
  amount: string,
): Promise<BidResult> {
  // betrag auf server prüfen
  if (!PRICE_PATTERN.test(amount.trim())) {
    return { error: 'Enter an amount like 19.99' };
  }

  let error: string | null = null;

  try {
    await placeBid(auctionId, toCents(amount));
  } catch (caught) {
    if (caught instanceof ApiError) {
      // statuscode texte von api holen
      error = getBidErrorMessage(caught.status, caught.message);
    } else {
      // api nicht erreichbar
      error = 'Could not place your bid. Please try again later';
    }
  }

  // detailseite neu laden
  revalidatePath('/auctions/' + auctionId);

  return { error: error };
}
