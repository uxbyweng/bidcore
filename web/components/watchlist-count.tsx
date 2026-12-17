'use client';

import { useWatchlistStore } from '@/lib/watchlist-store';

export function WatchlistCount() {
  const count = useWatchlistStore((state) => state.ids.length);

  if (count === 0) {
    return null;
  }

  // text für screenreader: "Watchlist, 3 watched auctions"
  let srText = count + ' watched auctions';
  if (count === 1) {
    srText = '1 watched auction';
  }

  return (
    <>
      <span
        aria-hidden="true"
        className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-foreground"
      >
        {count}
      </span>
      <span className="sr-only">, {srText}</span>
    </>
  );
}
