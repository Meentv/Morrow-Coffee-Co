import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";
import { BEANS } from "@/data/beans";
import { journalLatest } from "@/data/journal";
import { CATEGORY_LABELS } from "@/features/menu/types";

export type SearchKind = "menu" | "concept" | "coffee" | "journal" | "page";

export type SearchEntry = {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  kind: SearchKind;
  keywords: string;
};

const PAGE_ENTRIES: SearchEntry[] = [
  {
    id: "page-home",
    title: "Home",
    subtitle: "Page",
    to: "/",
    kind: "page",
    keywords: "homepage coffee kitchen hero",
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
      subtitle: "Proposed concept",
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

export function defaultSuggestions(): SearchEntry[] {
  const index = getSearchIndex();
  const wanted = ["page-menu", "menu-honey-oat-latte", "page-shop", "page-journal"];
  return wanted
    .map((id) => index.find((entry) => entry.id === id))
    .filter((entry): entry is SearchEntry => Boolean(entry));
}
