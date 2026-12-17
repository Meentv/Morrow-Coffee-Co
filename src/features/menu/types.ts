export const MENU_CATEGORIES = ["coffee", "cold", "kitchen", "bakery"] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  coffee: "Coffee",
  cold: "Cold drinks",
  kitchen: "Kitchen",
  bakery: "Bakery",
};

export const DRINK_PRESENTATIONS = [
  "espresso",
  "filter",
  "latte",
  "cappuccino",
  "mocha",
  "tea",
  "iced",
  "none",
] as const;

export type DrinkPresentation = (typeof DRINK_PRESENTATIONS)[number];

export type MenuOptionChoice = {
  id: string;
  label: string;
  priceDeltaCents: number;
};

export type MenuOptionGroup = {
  id: string;
  label: string;
  choices: readonly MenuOptionChoice[];
  required: boolean;
};

export type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  priceCents: number;
  image: string;
  width: number;
  height: number;
  alt: string;
  description: string;
  featured?: boolean;
  badge?: string;
  imageMismatch?: boolean;
  status: "verified";
  presentation?: DrinkPresentation;
  seasonal?: boolean;
  tagline?: string;
  options?: readonly MenuOptionGroup[];
};

export const PROPOSED_FAMILIES = ["signatures", "seasonal", "tea"] as const;

export type ProposedFamily = (typeof PROPOSED_FAMILIES)[number];

export const PROPOSED_FAMILY_LABELS: Record<ProposedFamily, string> = {
  signatures: "Morrow Signatures",
  seasonal: "Seasonal Collection",
  tea: "Tea & Refreshments",
};

export type ProposedItem = {
  id: string;
  name: string;
  family: ProposedFamily;
  category: MenuCategory;
  priceCents: null;
  status: "proposed";
  tagline: string;
  description: string;
  flavour: string;
  ingredients: readonly string[];
  preparation: string;
  visual: string;
  customisation: readonly string[];
  presentation: DrinkPresentation;
  image: string;
  width: number;
  height: number;
  alt: string;
  seasonal?: boolean;
  badge?: string;
};

export type CatalogueEntry = MenuItem | ProposedItem;

export function isProposed(entry: CatalogueEntry): entry is ProposedItem {
  return entry.status === "proposed";
}

export function isVerified(entry: CatalogueEntry): entry is MenuItem {
  return entry.status === "verified";
}

export type Purchasable = {
  id: string;
  name: string;
  priceCents: number;
  image: string;
};

export type CartLine = {
  id: string;
  name: string;
  priceCents: number;
  quantity: number;
  image: string;
};

export type CartTotals = {
  itemCount: number;
  subtotalCents: number;
  totalCents: number;
};
