import { Button } from '@/components/ui/button';
import { getAuctions } from '@/lib/api';

export default async function Home() {
  console.log('API URL:', process.env.BIDCORE_API_URL);
  const auctions = await getAuctions('open');
  console.log('Open auctions:', auctions.length);

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">BidCore</h1>
      <p className="mt-2 text-muted-foreground">Raise your paddle.</p>
      <Button className="mt-6">Browse auctions</Button>
    </main>
  );
}
