import Link from 'next/link';

export default function AuctionNotFound() {
  return (
    <main className="mx-auto max-w-3xl p-8 text-center">
      <h1 className="text-3xl font-bold">Auction not found</h1>
      <p className="mt-2 text-muted-foreground">
        This auction doesn&apos;t exist or has been withdrawn.
      </p>
      <Link href="/" className="mt-6 inline-block hover:underline">
        ← Back to all auctions
      </Link>
    </main>
  );
}
