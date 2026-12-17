import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { removeIds, toggleId } from './watchlist';

type WatchlistState = {
  ids: string[]; // nur auktions-ids
  hydrated: boolean; // true, sobald der gespeicherte stand geladen ist
  toggle: (id: string) => void;
  remove: (idsToRemove: string[]) => void;
};

// watchlist im browser, wird im localStorage gespeichert
export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set) => ({
      ids: [],
      hydrated: false,
      toggle: (id) => set((state) => ({ ids: toggleId(state.ids, id) })),
      remove: (idsToRemove) =>
        set((state) => ({ ids: removeIds(state.ids, idsToRemove) })),
    }),
    {
      name: 'bidcore-watchlist', // schlüssel im localStorage
      // gespeicherten stand erst nach dem ersten rendern laden (siehe WatchlistHydrator)
      skipHydration: true,
      // nur die ids speichern, "hydrated" gehört nicht in den localStorage
      partialize: (state) => ({ ids: state.ids }),
      // nach dem laden aus dem localStorage: merken, dass es fertig ist
      onRehydrateStorage: () => () => {
        useWatchlistStore.setState({ hydrated: true });
      },
    },
  ),
);
