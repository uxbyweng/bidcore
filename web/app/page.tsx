import { connection } from 'next/server';
import { AuctionCard } from '@/components/auction-card';
import { Button } from '@/components/ui/button';
import { getAuctions } from '@/lib/api';

export default async function Home() {
  // seite bei jeder anfrage neu erzeugen
  await connection();

  console.log('API URL:', process.env.BIDCORE_API_URL);
  const auctions = await getAuctions('open');
  console.log('Open auctions:', auctions.length);

  // einzahl / mehrzahl
  let countText = auctions.length + ' open auctions';
  if (auctions.length === 1) {
    countText = '1 open auction';
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">BidCore</h1>
      <p className="mt-2 text-muted-foreground">Raise your paddle.</p>
      <p className="mt-6 text-lg">{countText} right now</p>
      <Button className="mt-6">Browse auctions</Button>

      <section aria-labelledby="auctions-title" className="mt-10">
        <h2 id="auctions-title" className="text-2xl font-bold">
          Auctions
        </h2>
        <ul className="mt-4 space-y-3">
          {auctions.map((auction) => (
            <li key={auction.id}>
              <AuctionCard auction={auction} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
