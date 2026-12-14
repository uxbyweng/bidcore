import Link from 'next/link';
import { getAuction, getBids } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { Countdown } from '@/components/countdown';

type AuctionPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AuctionPage({ params }: AuctionPageProps) {
  const { id } = await params;

  // beide anfragen gleichzeitig starten
  const [auction, bids] = await Promise.all([getAuction(id), getBids(id)]);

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

  return (
    <main className="mx-auto max-w-3xl p-8">
      {/* Link zurück zu allen Auktionen */}
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← All auctions
      </Link>

      <h1 className="mt-4 text-3xl font-bold">{auction.title}</h1>
      <p className="mt-1 text-muted-foreground">by {auction.sellerUsername}</p>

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
