import Link from 'next/link';
import { AuctionCard } from '@/components/auction-card';
import { buttonVariants } from '@/components/ui/button';
import { getAuctions } from '@/lib/api';
import type { AuctionStatus } from '@/lib/types';

import { getUsername } from '@/lib/session';

type HomeProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;

  console.log('Signed in as:', await getUsername()); // TEST

  // künstliche zeitverzögerung (2 sek.) um skeleton loading zu testen
  // await new Promise((resolve) => setTimeout(resolve, 2000));

  // beendete auktionen (mit closed)
  let status: AuctionStatus = 'open';
  if (params.status === 'closed') {
    status = 'closed';
  }

  console.log('API URL:', process.env.BIDCORE_API_URL);
  const auctions = await getAuctions(status);
  // const auctions: Auction[] = []; // TEST: leere liste
  console.log('Auctions:', auctions.length);

  // count
  let countText = auctions.length + ' open auctions right now';
  if (status === 'closed') {
    countText = auctions.length + ' ended auctions';
  }

  // filter
  let openVariant: 'default' | 'outline' = 'outline';
  let closedVariant: 'default' | 'outline' = 'outline';
  if (status === 'open') {
    openVariant = 'default';
  } else {
    closedVariant = 'default';
  }

  // meldung bei leerer liste
  let emptyText = 'No open auctions right now. Check back soon.';
  if (status === 'closed') {
    emptyText = 'No auctions have ended yet.';
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">BidCore</h1>
      <p className="mt-2 text-muted-foreground">Raise your paddle.</p>

      <nav aria-label="Auction status" className="mt-6 flex gap-2">
        <Link
          href="/"
          aria-current={status === 'open'}
          className={buttonVariants({ variant: openVariant })}
        >
          Open
        </Link>
        <Link
          href="/?status=closed"
          aria-current={status === 'closed'}
          className={buttonVariants({ variant: closedVariant })}
        >
          Ended
        </Link>
      </nav>

      <section aria-labelledby="auctions-title" className="mt-8">
        <h2 id="auctions-title" className="text-2xl font-bold">
          Auctions
        </h2>
        <p className="mt-1 text-muted-foreground">{countText}</p>
        {auctions.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
            {emptyText}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {auctions.map((auction) => (
              <li key={auction.id}>
                <AuctionCard auction={auction} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
