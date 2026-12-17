import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toggleId } from './watchlist';

type WatchlistState = {
  ids: string[]; // nur auktions-ids
  toggle: (id: string) => void;
};

// watchlist im browser, wird im localStorage gespeichert
export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((state) => ({ ids: toggleId(state.ids, id) })),
    }),
    {
      name: 'bidcore-watchlist', // schlüssel im localStorage
      // gespeicherten stand erst nach dem ersten rendern laden (siehe WatchlistHydrator)
      skipHydration: true,
    },
  ),
);
