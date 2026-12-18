import Link from 'next/link';
import { formatDate, formatPrice } from '@/lib/format';
import type { Auction } from '@/lib/types';
import { WatchButton } from '@/components/watch-button';
import { TimeLeftChip } from '@/components/time-left-chip';
import { AuctionImage } from '@/components/auction-image';

type AuctionCardProps = {
  auction: Auction;
  currentUsername?: string | null; // eingeloggter user, fehlt bei gästen
  eagerImage?: boolean; // true für die karten ganz oben
};

export function AuctionCard({
  auction,
  currentUsername,
  eagerImage = false,
}: AuctionCardProps) {
  const isClosed = auction.status === 'closed';

  // eigene auktion -> kein watch-button
  const isOwn = auction.sellerUsername === currentUsername;

  // label in der fußzeile
  let priceLabel = 'Current bid';
  if (auction.bidCount === 0) {
    priceLabel = 'Starting price';
  } else if (isClosed) {
    priceLabel = 'Final price';
  }

  // end text
  let endText = 'Ends ' + formatDate(auction.endsAt);
  if (isClosed) {
    endText = 'Ended ' + formatDate(auction.endsAt);
  }

  // einzahl / mehrzahl
  let bidsText = auction.bidCount + ' bids';
  if (auction.bidCount === 0) {
    bidsText = 'no bids yet';
  } else if (auction.bidCount === 1) {
    bidsText = '1 bid';
  }

  // ergebnis nur bei beendeten auktionen
  let resultText = '';
  if (isClosed && auction.winner) {
    resultText = 'Won by ' + auction.winner;
  } else if (isClosed) {
    resultText = 'Ended without bids';
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card">
      {/* bild 4:3, platzhalter bis es echte bilder gibt (#105) */}
      <div className="relative aspect-4/3 bg-muted">
        <AuctionImage
          imageUrl={auction.imageUrl}
          alt=""
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          eager={eagerImage}
        />

        {/* watch-button oben rechts auf dem bild, nicht bei eigenen auktionen */}
        {!isOwn && (
          <div className="absolute top-3 right-3">
            <WatchButton auctionId={auction.id} title={auction.title} />
          </div>
        )}
      </div>

      {/* inhalt + fußzeile */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-1">
          <h3 className="text-xl font-bold wrap-break-word">
            <Link href={'/auctions/' + auction.id} className="hover:underline">
              {auction.title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            by {auction.sellerUsername}
          </p>
          {resultText && <p className="text-sm font-semibold">{resultText}</p>}
        </div>

        {/* fußzeile: immer ganz unten, links preis, rechts restzeit */}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t pt-4">
          <div>
            <p className="text-sm text-muted-foreground">
              {priceLabel} · {bidsText}
            </p>
            <p className="mt-1 font-mono text-2xl font-medium">
              {formatPrice(auction.currentPriceInCents)}
            </p>
          </div>
          <TimeLeftChip endsAt={auction.endsAt} endText={endText} />
        </div>
      </div>
    </article>
  );
}
