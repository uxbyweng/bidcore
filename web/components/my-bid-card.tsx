import Link from 'next/link';
import { formatDate, formatPrice } from '@/lib/format';
import { getStatusBadge } from '@/lib/my-bid-status';
import { cn } from '@/lib/utils';
import type { MyBid } from '@/lib/types';

type MyBidCardProps = {
  myBid: MyBid;
};

// auktion auf seite 'my bids'
export function MyBidCard({ myBid }: MyBidCardProps) {
  const badge = getStatusBadge(myBid.status);

  // won oder lost -> auktion ist zuende
  const hasEnded = myBid.status === 'won' || myBid.status === 'lost';

  let priceLabel = 'Current price';
  let endLabel = 'Ends';
  if (hasEnded) {
    priceLabel = 'Final price';
    endLabel = 'Ended';
  }

  return (
    <article className="h-full rounded-2xl border bg-card px-5 py-4">
      {/* titel + badge */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 text-lg font-bold">
          <Link href={'/auctions/' + myBid.id} className="hover:underline">
            {myBid.title}
          </Link>
        </h2>
        <span
          className={cn(
            'shrink-0 rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold',
            badge.className,
          )}
        >
          {badge.label}
        </span>
      </div>

      {/* preise + enddatum */}
      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Your bid</dt>
          <dd className="font-mono font-medium">
            {formatPrice(myBid.myHighestBidInCents)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{priceLabel}</dt>
          <dd className="font-mono font-medium">
            {formatPrice(myBid.currentPriceInCents)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{endLabel}</dt>
          <dd>{formatDate(myBid.endsAt)}</dd>
        </div>
      </dl>
    </article>
  );
}
