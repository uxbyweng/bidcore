'use client';

import { useEffect } from 'react';
import { useWatchlistStore } from '@/lib/watchlist-store';

// lädt gespeicherte watchlist erst nach erstem rendern
// server und browser sehen zuerst dasselbe (kein hydration-fehler)
export function WatchlistHydrator() {
  useEffect(() => {
    useWatchlistStore.persist.rehydrate();
  }, []);

  return null;
}
