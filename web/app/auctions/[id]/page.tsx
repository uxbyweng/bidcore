import Link from 'next/link';
import { ApiError, getAuction, getBids } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Countdown } from '@/components/countdown';
import { notFound } from 'next/navigation';
import type { Auction, Bid } from '@/lib/types';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { getMinimumBid } from '@/lib/bid-rules';
import { getUsername } from '@/lib/session';
import { BidForm } from './bid-form';
import { WatchButton } from '@/components/watch-button';
import { isUuid } from '@/lib/uuid';
import { AuctionImage } from '@/components/auction-image';

type AuctionPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AuctionPage({ params }: AuctionPageProps) {
  const { id } = await params;

  // keine uuid (z.b. /auctions/abc) -> gar nicht erst die api fragen
  if (!isUuid(id)) {
    notFound();
  }

  let auction: Auction;
  let bids: Bid[];

  try {
    [auction, bids] = await Promise.all([getAuction(id), getBids(id)]);
  } catch (error) {
    // api kennt auktion nicht -> not-found-seite
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    // alles andere (api aus, 500, ...) -> weiter an error.tsx
    throw error;
  }

  const isClosed = auction.status === 'closed';

  // aktueller preis bzw endpreis
  let priceLabel = 'Current price';
  if (isClosed) {
    priceLabel = 'Final price';
  }

  // "Ends" oder "Ended"
  let endLabel = 'Ends';
  if (isClosed) {
    endLabel = 'Ended';
  }

  // result nur wenn auktion closed
  let resultText = '';
  if (isClosed && auction.winner) {
    resultText = 'Won by ' + auction.winner;
  } else if (isClosed) {
    resultText = 'Ended without bids';
  }

  // meldung ohne gebote
  let noBidsText = 'No bids yet. Be the first to bid';
  if (isClosed) {
    noBidsText = 'No bids were placed.';
  }

  // eingeloggter user (nur zur anzeige, die api prüft selbst)
  const username = await getUsername();
  const isSeller = username === auction.sellerUsername;

  // "place a bid"
  let bidArea: ReactNode = null;
  if (isClosed) {
    // beendet -> nichts
    bidArea = null;
  } else if (!username) {
    // gast -> link zum login
    bidArea = (
      <Link
        href="/login"
        className={buttonVariants({ size: 'lg', className: 'mt-4 w-full' })}
      >
        Sign in to bid
      </Link>
    );
  } else if (isSeller) {
    // eigene auktion -> kein formular
    bidArea = null;
  } else {
    // eingeloggt, fremde auktion -> formular
    bidArea = (
      <BidForm auctionId={auction.id} minimumInCents={getMinimumBid(auction)} />
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      {/* Link zurück zu allen Auktionen */}
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← All auctions
      </Link>

      {/* hauptbild 4:3, oben auf der seite -> sofort laden */}
      <div className="relative mt-4 aspect-4/3 overflow-hidden rounded-2xl border bg-muted">
        <AuctionImage
          imageUrl={auction.imageUrl}
          alt={auction.title}
          sizes="(min-width: 768px) 704px, 100vw"
          eager
        />
      </div>

      <h1 className="mt-4 text-3xl font-bold">{auction.title}</h1>
      <p className="mt-1 text-muted-foreground">by {auction.sellerUsername}</p>
      {/* watch-button mit text, nicht bei eigenen auktionen */}
      {!isSeller && (
        <div className="mt-3">
          <WatchButton auctionId={auction.id} title={auction.title} showText />
        </div>
      )}

      {resultText && <p className="mt-4 text-lg font-semibold">{resultText}</p>}

      <p className="mt-6 whitespace-pre-line">{auction.description}</p>

      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl border bg-card p-5">
        <dt className="text-muted-foreground">Starting price</dt>
        <dd className="font-mono">
          {formatPrice(auction.startingPriceInCents)}
        </dd>

        <dt className="text-muted-foreground">{priceLabel}</dt>
        <dd className="font-mono text-xl font-medium">
          {formatPrice(auction.currentPriceInCents)}
        </dd>

        <dt className="text-muted-foreground">Bids</dt>
        <dd>{auction.bidCount}</dd>

        <dt className="text-muted-foreground">{endLabel}</dt>
        <dd>{formatDate(auction.endsAt)}</dd>
        {!isClosed && (
          <>
            <dt className="text-muted-foreground">Time left</dt>
            <dd className="font-mono">
              <Countdown endsAt={auction.endsAt} />
            </dd>
          </>
        )}
      </dl>

      {bidArea && (
        <section
          aria-labelledby="place-bid-title"
          className="mt-8 rounded-2xl border bg-card p-5"
        >
          <h2 id="place-bid-title" className="text-xl font-bold">
            Place a bid
          </h2>
          {bidArea}
        </section>
      )}

      <section aria-labelledby="bids-title" className="mt-10">
        <h2 id="bids-title" className="text-2xl font-bold">
          Bid history
        </h2>

        {bids.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed p-6 text-center text-muted-foreground">
            {noBidsText}
          </p>
        ) : (
          <table className="mt-4 w-full text-left">
            <thead className="text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 font-normal">
                  Bidder
                </th>
                <th scope="col" className="py-2 font-normal">
                  Amount
                </th>
                <th scope="col" className="py-2 font-normal">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {bids.map((bid) => (
                <tr key={bid.id} className="border-t">
                  <td className="py-2">{bid.bidderUsername}</td>
                  <td className="py-2 font-mono">
                    {formatPrice(bid.amountInCents)}
                  </td>
                  <td className="py-2 text-sm text-muted-foreground">
                    {formatDate(bid.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
