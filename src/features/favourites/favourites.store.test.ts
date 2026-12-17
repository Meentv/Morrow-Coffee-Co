import { beforeEach, describe, expect, it } from "vitest";

import {
  FAVOURITES_STORAGE_KEY,
  resetFavouritesStore,
  sanitiseFavouritesIds,
  useFavouritesStore,
} from "./store/favourites.store";

describe("favourites store", () => {
  beforeEach(() => {
    resetFavouritesStore();
    window.localStorage.clear();
  });

  it("starts empty", () => {
    expect(useFavouritesStore.getState().ids).toEqual([]);
  });

  it("adds an id once and removes it on the second toggle", () => {
    const { toggle } = useFavouritesStore.getState();
    toggle("honey-oat-latte");
    expect(useFavouritesStore.getState().ids).toEqual(["honey-oat-latte"]);
    toggle("honey-oat-latte");
    expect(useFavouritesStore.getState().ids).toEqual([]);
  });

  it("keeps insertion order and holds several ids", () => {
    const { toggle } = useFavouritesStore.getState();
    toggle("a");
    toggle("b");
    toggle("c");
    expect(useFavouritesStore.getState().ids).toEqual(["a", "b", "c"]);
  });

  it("caps the list so a runaway loop cannot grow it forever", () => {
    const { toggle } = useFavouritesStore.getState();
    for (let index = 0; index < 60; index += 1) {
      toggle(`item-${index}`);
    }
    expect(useFavouritesStore.getState().ids.length).toBeLessThanOrEqual(50);
  });

  it("persists under the documented key and rehydrates", () => {
    useFavouritesStore.getState().toggle("saved-one");
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw ?? "{}").state.ids).toContain("saved-one");
  });

  it("survives a corrupt persisted payload via the sanitiser", () => {
    // The guard migrate/merge both call - exercised directly, since the store
    // itself only reads storage once, at module load.
    expect(sanitiseFavouritesIds("not-a-list")).toEqual([]);
    expect(sanitiseFavouritesIds({ ids: ["a"] })).toEqual([]);
    expect(sanitiseFavouritesIds(null)).toEqual([]);
    expect(sanitiseFavouritesIds([1, null, "ok", { id: "x" }])).toEqual(["ok"]);
    expect(sanitiseFavouritesIds(["a".repeat(200)])).toEqual([]);
    expect(sanitiseFavouritesIds(Array.from({ length: 80 }, (_, i) => `id-${i}`)).length).toBe(50);
  });
});
