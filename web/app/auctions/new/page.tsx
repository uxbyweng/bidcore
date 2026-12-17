import type { Metadata } from 'next';
import { requireSignIn } from '@/lib/session';
import { ListingForm } from './listing-form';

export const metadata: Metadata = {
  title: 'Sell an item | BidCore',
};

export default async function NewAuctionPage() {
  // nur eingeloggte user haben zugriff
  await requireSignIn();

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">Sell an item</h1>
      {/* claim: */}
      <p className="mt-2 font-heading text-xl font-semibold text-primary-text">
        Turn used items into cash.
      </p>
      <p className="mt-1 text-muted-foreground">
        Describe your item and set a starting price.
      </p>

      <ListingForm />
    </main>
  );
}
