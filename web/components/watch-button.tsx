'use client';

import { HeartIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useWatchlistStore } from '@/lib/watchlist-store';

type WatchButtonProps = {
  auctionId: string;
  title: string; // für screenreader: "Watch Commodore 64"
  showText?: boolean; // true: herz + "Watch" (detailseite), sonst nur herz (karte)
};

// herz zum beobachten und nicht mehr beobachten
export function WatchButton({
  auctionId,
  title,
  showText = false,
}: WatchButtonProps) {
  // nur true/false für diese auktion -> rendert nur neu, wenn sich das ändert
  const isWatched = useWatchlistStore((state) => state.ids.includes(auctionId));
  const toggle = useWatchlistStore((state) => state.toggle);

  // beobachtet: butter-gelbes herz mit dunklem rand (wie der zähler im header)
  let heartFill = 'fill-none';
  if (isWatched) {
    heartFill = 'fill-accent stroke-accent-foreground';
  }

  // nur herz: runder knopf 44x44px, mit text: breiter
  let sizeClass = 'size-11';
  if (showText) {
    sizeClass = 'h-11 gap-2 px-4';
  }

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={isWatched}
      aria-label={'Watch ' + title}
      onClick={() => toggle(auctionId)}
      className={cn('rounded-full bg-card dark:bg-card', sizeClass)}
    >
      <HeartIcon className={cn('size-5', heartFill)} aria-hidden="true" />
      {showText && 'Watch'}
    </Button>
  );
}
