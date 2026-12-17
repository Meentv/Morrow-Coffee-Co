import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const FAVOURITES_STORAGE_KEY = "morrow-favourites";
const MAX_FAVOURITES = 50;

export function sanitiseFavouritesIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((id): id is string => typeof id === "string" && id.length > 0 && id.length < 80)
    .slice(0, MAX_FAVOURITES);
}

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
      migrate: (persisted) => ({
        ids: sanitiseFavouritesIds((persisted as { ids?: unknown } | undefined)?.ids),
      }),
      merge: (persisted, current) => ({
        ...current,
        ids: sanitiseFavouritesIds((persisted as { ids?: unknown } | undefined)?.ids),
      }),
    },
  ),
);

export function resetFavouritesStore(): void {
  useFavouritesStore.setState({ ids: [] });
}
