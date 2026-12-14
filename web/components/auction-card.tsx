import { formatDate, formatPrice } from '@/lib/format';
import type { Auction } from '@/lib/types';

type AuctionCardProps = {
  auction: Auction;
};

export function AuctionCard({ auction }: AuctionCardProps) {
  // beo '0' geboten startpreis anzeigen
  let priceLabel = 'current bid';
  if (auction.bidCount === 0) {
    priceLabel = 'starting price';
  }

  // einzahl / mehrzahl
  let bidsText = auction.bidCount + ' bids';
  if (auction.bidCount === 0) {
    bidsText = 'no bids yet';
  } else if (auction.bidCount === 1) {
    bidsText = '1 bid';
  }

  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card px-5 py-4">
      {/* links: titel, verkäufer, ende, gebote */}
      <div className="min-w-0 flex-[1_1_240px] space-y-1.5">
        <h3 className="text-lg font-bold">{auction.title}</h3>
        <p className="text-sm text-muted-foreground">
          by {auction.sellerUsername}
        </p>
        <p className="text-sm text-muted-foreground">
          Ends {formatDate(auction.endsAt)} · {bidsText}
        </p>
      </div>

      {/* rechts: preis */}
      <div className="flex-none text-right">
        <p className="text-xs text-muted-foreground">{priceLabel}</p>
        <p className="font-mono text-xl font-medium">
          {formatPrice(auction.currentPriceInCents)}
        </p>
      </div>
    </article>
  );
}
