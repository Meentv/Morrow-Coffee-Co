import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";
import { BEANS } from "@/data/beans";
import { journalLatest } from "@/data/journal";
import { CATEGORY_LABELS } from "@/features/menu/types";

/**
 * The Smart Search index — one flat list over everything a visitor can reach.
 *
 * Verified menu items, proposed concepts (searchable but clearly labelled and
 * linking to the concept sheet, never to a purchase), retail coffees, journal
 * notes and the site's own pages. Built once at module load from the same data
 * files the pages render from, so search can never disagree with the menu.
 */

export type SearchKind = "menu" | "concept" | "coffee" | "journal" | "page";

export type SearchEntry = {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  kind: SearchKind;
  keywords: string;
};

/** Static pages worth jumping to. */
const PAGE_ENTRIES: SearchEntry[] = [
  {
    id: "page-home",
    title: "Home",
    subtitle: "The ritual",
    to: "/",
    kind: "page",
    keywords: "intro entrance coffee ritual hero",
  },
  {
    id: "page-menu",
    title: "Full menu",
    subtitle: "Page",
    to: "/menu",
    kind: "page",
    keywords: "food drinks coffee list",
  },
  {
    id: "page-shop",
    title: "Coffee shop",
    subtitle: "Page",
    to: "/shop",
    kind: "page",
    keywords: "beans bags roast retail",
  },
  {
    id: "page-kitchen",
    title: "The kitchen",
    subtitle: "Page",
    to: "/kitchen",
    kind: "page",
    keywords: "chef breakfast catering private booking",
  },
  {
    id: "page-journal",
    title: "Journal",
    subtitle: "Page",
    to: "/journal",
    kind: "page",
    keywords: "articles notes guides",
  },
  {
    id: "page-order",
    title: "Your basket & order",
    subtitle: "Page",
    to: "/order",
    kind: "page",
    keywords: "cart checkout pay order",
  },
  {
    id: "page-contact",
    title: "Contact",
    subtitle: "Page",
    to: "/contact",
    kind: "page",
    keywords: "enquire email address help",
  },
  {
    id: "page-privacy",
    title: "Privacy",
    subtitle: "Legal",
    to: "/privacy",
    kind: "page",
    keywords: "data cookies gdpr",
  },
  {
    id: "page-terms",
    title: "Terms of service",
    subtitle: "Legal",
    to: "/terms",
    kind: "page",
    keywords: "conditions ordering agreement",
  },
];

let cachedIndex: SearchEntry[] | null = null;

/** The full index, built once and reused across keystrokes. */
export function getSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;

  cachedIndex = [
    ...MENU_ITEMS.map<SearchEntry>((item) => ({
      id: `menu-${item.id}`,
      title: item.name,
      subtitle: CATEGORY_LABELS[item.category],
      to: `/menu/${item.id}`,
      kind: "menu",
      keywords: `${item.description} ${item.tagline ?? ""} ${item.badge ?? ""}`,
    })),
    ...PROPOSED_ITEMS.map<SearchEntry>((item) => ({
      id: `concept-${item.id}`,
      title: item.name,
      subtitle: "Proposed concept — not on the menu",
      to: `/menu/${item.id}`,
      kind: "concept",
      keywords: `${item.description} ${item.tagline} ${item.flavour} concept proposal`,
    })),
    ...BEANS.map<SearchEntry>((bean) => ({
      id: `bean-${bean.slug}`,
      title: bean.name,
      subtitle: `Coffee · ${bean.roast} roast`,
      to: `/shop/${bean.slug}`,
      kind: "coffee",
      keywords: `${bean.tagline} ${bean.notes.join(" ")} ${bean.origin} ${bean.process} bag`,
    })),
    ...journalLatest().map<SearchEntry>((entry) => ({
      id: `journal-${entry.slug}`,
      title: entry.title,
      subtitle: `Journal · ${entry.section}`,
      to: `/journal/${entry.slug}`,
      kind: "journal",
      keywords: `${entry.dek} ${entry.body.join(" ")}`,
    })),
    ...PAGE_ENTRIES,
  ];

  return cachedIndex;
}

/**
 * Rank the index for a query. Title hits beat subtitle hits beat keyword
 * hits; ties keep the index order (menu first). Case-insensitive substring
 * matching — no fuzzy engine, because "cappucino" should not silently return
 * cappuccino when a typo'd search that finds nothing is the honest outcome.
 */
export function searchIndex(query: string, limit = 8): SearchEntry[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const scored: { entry: SearchEntry; score: number }[] = [];

  for (const entry of getSearchIndex()) {
    const title = entry.title.toLowerCase();
    const subtitle = entry.subtitle.toLowerCase();
    const keywords = entry.keywords.toLowerCase();

    let score = 0;
    if (title === needle) score += 6;
    else if (title.startsWith(needle)) score += 4;
    else if (title.includes(needle)) score += 3;

    if (subtitle.includes(needle)) score += 1;
    if (keywords.includes(needle)) score += 1;

    if (score > 0) scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((hit) => hit.entry);
}

/** Suggestions for the empty state — the four places most people want. */
export function defaultSuggestions(): SearchEntry[] {
  const index = getSearchIndex();
  const wanted = ["page-menu", "menu-honey-oat-latte", "page-shop", "page-journal"];
  return wanted
    .map((id) => index.find((entry) => entry.id === id))
    .filter((entry): entry is SearchEntry => Boolean(entry));
}
