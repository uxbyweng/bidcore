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

  // beendete auktionen (mit closed)
  let status: AuctionStatus = 'open';
  if (params.status === 'closed') {
    status = 'closed';
  }

  const auctions = await getAuctions(status);

  // eingeloggter user (nur zur anzeige, die api prüft selbst)
  const username = await getUsername();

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
    <main className="page-container py-8">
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
          <ul className="mt-4 card-grid">
            {auctions.map((auction, index) => (
              <li key={auction.id}>
                {/* die ersten 3 karten sind sofort sichtbar -> bild nicht lazy */}
                <AuctionCard
                  auction={auction}
                  currentUsername={username}
                  eagerImage={index < 3}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
