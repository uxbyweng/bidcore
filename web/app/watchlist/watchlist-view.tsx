'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AuctionCard } from '@/components/auction-card';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Auction } from '@/lib/types';
import { useWatchlistStore } from '@/lib/watchlist-store';

// antwort von GET /api/watchlist
type WatchlistResponse = {
  auctions: Auction[];
  missingIds: string[];
};

export function WatchlistView() {
  const hydrated = useWatchlistStore((state) => state.hydrated);
  const ids = useWatchlistStore((state) => state.ids);
  const remove = useWatchlistStore((state) => state.remove);

  // geladene auktionen (null = noch nicht geladen)
  const [auctions, setAuctions] = useState<Auction[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // erst laden, wenn die ids aus dem localStorage da sind
    if (!hydrated) {
      return;
    }

    // ids einmal lesen: unwatch auf dieser seite löst kein neues laden aus
    const savedIds = useWatchlistStore.getState().ids;

    async function load() {
      try {
        const response = await fetch(
          '/api/watchlist?ids=' + savedIds.join(','),
        );
        if (!response.ok) {
          setFailed(true);
          return;
        }

        const data: WatchlistResponse = await response.json();
        setAuctions(data.auctions);

        // auktionen, die es nicht mehr gibt, aus der watchlist entfernen
        if (data.missingIds.length > 0) {
          remove(data.missingIds);
        }
      } catch {
        // netzwerkfehler
        setFailed(true);
      }
    }

    load();
  }, [hydrated, remove]);

  if (failed) {
    return (
      <p role="alert" className="mt-8 text-destructive">
        Could not load your watchlist. Please try again later.
      </p>
    );
  }

  // noch nicht geladen -> platzhalter
  if (auctions === null) {
    return (
      <div role="status" className="mt-8">
        <span className="sr-only">Loading your watchlist…</span>
        <ul className="mt-4 card-grid" aria-hidden="true">
          <li>
            <Skeleton className="h-24 rounded-2xl" />
          </li>
          <li>
            <Skeleton className="h-24 rounded-2xl" />
          </li>
        </ul>
      </div>
    );
  }

  // nur auktionen zeigen, die noch beobachtet werden (unwatch blendet sofort aus)
  const watched = auctions.filter((auction) => ids.includes(auction.id));

  if (watched.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed p-8 text-center">
        <p className="text-muted-foreground">
          You&apos;re not watching any auctions yet.
        </p>
        <Link href="/" className={buttonVariants({ className: 'mt-4' })}>
          Browse auctions
        </Link>
      </div>
    );
  }

  // einzahl / mehrzahl
  let countText = 'Watching ' + watched.length + ' auctions';
  if (watched.length === 1) {
    countText = 'Watching 1 auction';
  }

  return (
    <section aria-labelledby="watched-title" className="mt-8">
      <h2 id="watched-title" className="sr-only">
        Watched auctions
      </h2>
      <p className="text-muted-foreground">{countText}</p>
      <ul className="mt-4 space-y-3">
        {watched.map((auction) => (
          <li key={auction.id}>
            <AuctionCard auction={auction} />
          </li>
        ))}
      </ul>
    </section>
  );
}
