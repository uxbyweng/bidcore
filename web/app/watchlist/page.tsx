import type { Metadata } from 'next';
import { WatchlistView } from './watchlist-view';

export const metadata: Metadata = {
  title: 'Watchlist | BidCore',
};

export default function WatchlistPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Watchlist</h1>
      <p className="mt-2 text-muted-foreground">
        Auctions you keep an eye on. Saved in this browser, no account needed.
      </p>

      <WatchlistView />
    </main>
  );
}
