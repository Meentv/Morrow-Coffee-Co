import { describe, expect, it } from "vitest";

import { defaultSuggestions, getSearchIndex, searchIndex } from "./searchIndex";
import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";
import { BEANS } from "@/data/beans";
import { journalLatest } from "@/data/journal";

describe("smart search index", () => {
  it("covers every catalogue the site publishes", () => {
    const index = getSearchIndex();
    // Menu + concepts + beans + journal + the nine static pages.
    expect(index.length).toBe(
      MENU_ITEMS.length + PROPOSED_ITEMS.length + BEANS.length + journalLatest().length + 9,
    );
    expect(new Set(index.map((entry) => entry.id)).size).toBe(index.length);
  });

  it("finds a drink by name and routes to its detail page", () => {
    // "Honey Oat" is also a coffee bean - the full name must win for the
    // drink, and both must be reachable from the same query.
    const hits = searchIndex("honey oat latte");
    expect(hits[0]?.title).toBe("Honey Oat Latte");
    expect(hits[0]?.to).toBe("/menu/honey-oat-latte");
    expect(hits[0]?.kind).toBe("menu");

    const shorter = searchIndex("honey oat");
    expect(shorter.some((hit) => hit.title === "Honey Oat")).toBe(true);
    expect(shorter.some((hit) => hit.title === "Honey Oat Latte")).toBe(true);
  });

  it("finds a concept but labels it as proposed", () => {
    const hits = searchIndex("daybreak");
    expect(hits[0]?.title).toBe("Daybreak Latte");
    expect(hits[0]?.kind).toBe("concept");
    expect(hits[0]?.subtitle).toMatch(/proposed concept/i);
  });

  it("finds a coffee and a journal note", () => {
    expect(searchIndex("first light")[0]?.kind).toBe("coffee");
    expect(searchIndex("oat milk")[0]?.kind).toBe("journal");
  });

  it("returns nothing for gibberish rather than fuzzy-matching nonsense", () => {
    expect(searchIndex("zzzzqqq")).toEqual([]);
    expect(searchIndex("   ")).toEqual([]);
    expect(searchIndex("")).toEqual([]);
  });

  it("caps results so the panel never becomes a wall", () => {
    const hits = searchIndex("coffee", 5);
    expect(hits.length).toBeLessThanOrEqual(5);
  });

  it("ranks a title hit above a description-only hit", () => {
    const hits = searchIndex("croissant");
    expect(hits[0]?.title.toLowerCase()).toContain("croissant");
  });

  it("offers suggestions before the visitor types", () => {
    const suggestions = defaultSuggestions();
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.every((entry) => entry.to.startsWith("/"))).toBe(true);
  });
});
