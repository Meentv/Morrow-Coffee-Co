/**
 * Menu domain types.
 *
 * Money is stored as an integer number of cents everywhere in the app.
 * `$5.50` is `550`. No floating point arithmetic is ever performed on prices.
 *
 * Two catalogues exist and they are deliberately different types:
 *
 *  - `MenuItem` — VERIFIED. Real products with real prices, migrated from the
 *    original site. These can be ordered.
 *  - `ProposedItem` — PROPOSED. Original menu concepts written for the
 *    redesign, marked `status: "proposed"`, with **no price** until the owner
 *    approves one. These can be browsed and read, never ordered.
 *
 * The split is a truth mechanism, not a style choice: nothing unapproved can
 * accidentally reach the cart because it is not the type the cart accepts.
 */

export const MENU_CATEGORIES = ["coffee", "cold", "kitchen", "bakery"] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

/** Display order + labels for the category filter row, matching the original markup. */
export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  coffee: "Coffee",
  cold: "Cold drinks",
  kitchen: "Kitchen",
  bakery: "Bakery",
};

/**
 * How a drink is built in3D. Menu items that aren't drinks (food, bakery)
 * use `none` and are presented with photography instead.
 */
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

/**
 * An approved customisation option on a product (size, milk, …).
 *
 * No verified product declares one today — the original menu has none — so
 * the customiser ships the engine and the rendering, and the data fills in
 * the moment the owner approves real options with real prices. Options are
 * never invented here.
 */
export type MenuOptionChoice = {
  id: string;
  label: string;
  /** Added to the base price. Integer cents. */
  priceDeltaCents: number;
};

export type MenuOptionGroup = {
  id: string;
  label: string;
  choices: readonly MenuOptionChoice[];
  /** Exactly one choice must be selected for the configuration to be valid. */
  required: boolean;
};

export type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  /** Integer cents. Never a float. */
  priceCents: number;
  /** Path under /images. See docs/IMAGE_AUDIT.md for provenance status. */
  image: string;
  /** Intrinsic dimensions, required so the browser reserves layout space (no CLS). */
  width: number;
  height: number;
  alt: string;
  description: string;
  /** Featured items appear in the homepage "what's on" grid. */
  featured?: boolean;
  /** Small pill rendered over the image, e.g. "house favourite". */
  badge?: string;
  /**
   * True when the only available photo does not depict this product.
   * Surfaced in docs/IMAGE_AUDIT.md rather than hidden behind inaccurate alt text.
   */
  imageMismatch?: boolean;
  /** Truth marker — every entry in MENU_ITEMS sets this explicitly. */
  status: "verified";
  /**3D build for the ritual cup; omitted (none) for food. */
  presentation?: DrinkPresentation;
  /** Part of the current seasonal drop. */
  seasonal?: boolean;
  /** Short editorial line used on the product page. */
  tagline?: string;
  /** Approved customisation options — none exist yet; see MenuOptionGroup. */
  options?: readonly MenuOptionGroup[];
};

/* ---------- Proposed catalogue ---------- */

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
  /** Family groups the concept menu; category keeps it filter-compatible. */
  family: ProposedFamily;
  category: MenuCategory;
  /** Always null — a price exists only after the owner approves one. */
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

/** Type guard for the two catalogues — the cart only ever sees MenuItem. */
export function isProposed(entry: CatalogueEntry): entry is ProposedItem {
  return entry.status === "proposed";
}

export function isVerified(entry: CatalogueEntry): entry is MenuItem {
  return entry.status === "verified";
}

/**
 * The minimum a product must provide to go in the basket.
 *
 * Deliberately structural rather than `MenuItem`: the retail bean shop sells
 * variants (a weight + a grind) that are not menu items, but they must land in
 * the same persisted basket so a visitor never ends up with two carts.
 */
export type Purchasable = {
  id: string;
  name: string;
  priceCents: number;
  image: string;
};

/** A cart line as persisted by Zustand. Snapshot of the product at add-time. */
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
