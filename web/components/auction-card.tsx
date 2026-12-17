import Link from 'next/link';
import { formatDate, formatPrice } from '@/lib/format';
import type { Auction } from '@/lib/types';
import { WatchButton } from '@/components/watch-button';

type AuctionCardProps = {
  auction: Auction;
};

export function AuctionCard({ auction }: AuctionCardProps) {
  const isClosed = auction.status === 'closed';

  // label
  let priceLabel = 'current bid';
  if (auction.bidCount === 0) {
    priceLabel = 'starting price';
  } else if (isClosed) {
    priceLabel = 'final price';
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
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card px-5 py-4">
      {/* links: titel, verkäufer, ende, gebote */}
      <div className="min-w-0 flex-[1_1_240px] space-y-1.5">
        <h3 className="text-lg font-bold">
          <Link href={'/auctions/' + auction.id} className="hover:underline">
            {auction.title}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">
          by {auction.sellerUsername}
        </p>
        <p className="text-sm text-muted-foreground">
          {endText} · {bidsText}
        </p>
        {resultText && <p className="text-sm font-semibold">{resultText}</p>}
      </div>

      {/* rechts: preis + watch */}
      <div className="flex-none text-right">
        <p className="text-xs text-muted-foreground">{priceLabel}</p>
        <p className="font-mono text-xl font-medium">
          {formatPrice(auction.currentPriceInCents)}
        </p>
        <div className="mt-2">
          <WatchButton auctionId={auction.id} title={auction.title} />
        </div>
      </div>
    </article>
  );
}
