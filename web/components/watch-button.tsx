'use client';

import { EyeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWatchlistStore } from '@/lib/watchlist-store';

type WatchButtonProps = {
  auctionId: string;
  title: string; // für screenreader: "Watch Commodore 64"
};

// button zum beobachten und nicht mehr beobachten
export function WatchButton({ auctionId, title }: WatchButtonProps) {
  // nur true/false für diese auktion -> rendert nur neu, wenn sich das ändert
  const isWatched = useWatchlistStore((state) => state.ids.includes(auctionId));
  const toggle = useWatchlistStore((state) => state.toggle);

  // beobachtet: butter-gelb mit gefülltem auge, sonst nur mit rahmen
  let className = '';
  let iconFill = 'none';
  if (isWatched) {
    className =
      'border-transparent bg-accent text-accent-foreground hover:bg-accent dark:border-transparent dark:bg-accent dark:hover:bg-accent';
    iconFill = 'currentColor';
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={isWatched}
      onClick={() => toggle(auctionId)}
      className={className}
    >
      <EyeIcon fill={iconFill} aria-hidden="true" />
      Watch
      <span className="sr-only"> {title}</span>
    </Button>
  );
}
