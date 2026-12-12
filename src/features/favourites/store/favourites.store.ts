import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Saved favourites — local to this browser, on purpose.
 *
 * There are no customer accounts on this site, so favourites live in
 * localStorage and go no further. Nothing here implies cross-device
 * synchronisation, and nothing is collected: clearing site data clears
 * favourites, exactly as a visitor would expect.
 */

export const FAVOURITES_STORAGE_KEY = "morrow-favourites";
const MAX_FAVOURITES = 50;

type FavouritesState = {
  ids: string[];
  toggle: (id: string) => void;
  isFavourite: (id: string) => boolean;
};

export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set, get) => ({
      ids: [],

      toggle: (id) =>
        set((state) => {
          if (state.ids.includes(id)) {
            return { ids: state.ids.filter((candidate) => candidate !== id) };
          }
          if (state.ids.length >= MAX_FAVOURITES) return state;
          return { ids: [...state.ids, id] };
        }),

      isFavourite: (id) => get().ids.includes(id),
    }),
    {
      name: FAVOURITES_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({ ids: state.ids }),
      // Whatever came back must be a list of short strings, or it is dropped.
      migrate: (persisted) => {
        const ids = (persisted as { ids?: unknown } | undefined)?.ids;
        return {
          ids: Array.isArray(ids)
            ? ids.filter((id): id is string => typeof id === "string" && id.length < 80).slice(0, MAX_FAVOURITES)
            : [],
        };
      },
      merge: (persisted, current) => {
        const ids = (persisted as { ids?: unknown } | undefined)?.ids;
        return {
          ...current,
          ids: Array.isArray(ids)
            ? ids.filter((id): id is string => typeof id === "string" && id.length < 80).slice(0, MAX_FAVOURITES)
            : [],
        };
      },
    },
  ),
);

/** Test helper — restores the pristine, empty store. */
export function resetFavouritesStore(): void {
  useFavouritesStore.setState({ ids: [] });
}
