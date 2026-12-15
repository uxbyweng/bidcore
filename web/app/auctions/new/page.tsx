import type { Metadata } from 'next';
import { requireSignIn } from '@/lib/session';
import { ListingForm } from './listing-form';

export const metadata: Metadata = {
  title: 'New listing | BidCore',
};

export default async function NewAuctionPage() {
  // nur eingeloggte user haben zugriff
  await requireSignIn();

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">New listing</h1>
      <p className="mt-2 text-muted-foreground">
        Describe your item and set a starting price.
      </p>

      <ListingForm />
    </main>
  );
}
