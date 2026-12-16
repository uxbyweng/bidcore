'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError, createAuction } from '@/lib/api';
import { checkPrice, toCents } from '@/lib/listing-rules';

// werte aus formular
export type ListingInput = {
  title: string;
  description: string;
  startingPrice: string;
  endsAt: string;
};

// bei fehler: error text für formular
export type ListingResult = {
  error: string;
};

export async function createListing(
  input: ListingInput,
): Promise<ListingResult> {
  // preis auch auf server prüfen (vor der umrechnung)
  const priceCheck = checkPrice(input.startingPrice);
  if (priceCheck !== true) {
    return { error: priceCheck };
  }

  // ohne enddatum weglassen -> api setzt 3 tage
  let endsAt: string | undefined = undefined;
  if (input.endsAt !== '') {
    endsAt = input.endsAt;
  }

  let newId: string;

  const auction = await createAuction({
    title: input.title,
    description: input.description,
    startingPriceInCents: toCents(input.startingPrice),
    endsAt: endsAt,
  });
  newId = auction.id;

  // startseite neu laden, damit liste neue auktion zeigt
  revalidatePath('/');
  redirect('/auctions/' + newId);
}
