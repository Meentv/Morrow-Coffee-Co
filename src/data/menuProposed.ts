/**
 * PROPOSED menu concepts — original products designed for the redesign.
 *
 * ── Read this before publishing anything from this file ─────────────────────
 * Every entry here is a *proposal*. None of it is on the menu today, none of
 * it has a price, and none of it can be added to a basket — by type, not by
 * convention (`priceCents: null`, `status: "proposed"`). The concepts were
 * written to complete the menu experience the brief asks for; they become
 * real products only when the owner approves the name, the recipe and the
 * price together.
 *
 * The copy follows the same voice as the verified menu: specific, plain,
 * no invented history, no unverifiable claims.
 */

import type { DrinkPresentation, ProposedFamily, ProposedItem } from "@/features/menu/types";

type ConceptSeed = {
  id: string;
  name: string;
  family: ProposedFamily;
  category: ProposedItem["category"];
  tagline: string;
  description: string;
  flavour: string;
  ingredients: readonly string[];
  preparation: string;
  visual: string;
  customisation: readonly string[];
  presentation: DrinkPresentation;
  image: string;
  alt: string;
  badge?: string;
  seasonal?: boolean;
};

const CONCEPTS: readonly ConceptSeed[] = [
  /* ---------- MORROW Signatures ---------- */
  {
    id: "daybreak-latte",
    name: "Daybreak Latte",
    family: "signatures",
    category: "coffee",
    tagline: "The first ten minutes, poured.",
    description:
      "A double espresso lengthened with steamed milk and a spoon of brown-butter honey — sweet, toasted, and built for the quiet start of the day.",
    flavour: "Toasted butter, brown sugar, soft malt.",
    ingredients: ["Double espresso", "Steamed milk of choice", "Brown-butter honey", "Sea salt"],
    preparation:
      "Espresso pulled over the honey so it melts in, milk steamed to a low gloss, poured through the centre.",
    visual: "Warm caramel crema with a slow, low-contrast pour line.",
    customisation: ["Milk choice", "Extra shot", "Half sweet"],
    presentation: "latte",
    image: "/images/concepts/daybreak-latte.jpg",
    alt: "Concept image: a latte in a cream ceramic cup with warm caramel crema",
    badge: "signature concept",
  },
  {
    id: "velvet-mocha",
    name: "Velvet Mocha",
    family: "signatures",
    category: "coffee",
    tagline: "Chocolate that behaves like coffee.",
    description:
      "Dark chocolate ganache stirred into a fresh shot, topped with steamed milk and a scatter of cocoa nib. Bittersweet on purpose.",
    flavour: "70% cocoa, espresso bitterness, toasted nib.",
    ingredients: ["Double espresso", "Dark chocolate ganache", "Steamed milk", "Cocoa nib"],
    preparation: "Ganache melted under the shot, milk poured to a soft dome, nibs last.",
    visual: "Deep brown surface with a pale foam crescent at the rim.",
    customisation: ["Milk choice", "Extra chocolate", "Half sweet"],
    presentation: "mocha",
    image: "/images/concepts/velvet-mocha.jpg",
    alt: "Concept image: a dark mocha with cocoa nibs in a ceramic cup",
    badge: "signature concept",
  },
  {
    id: "amber-americano",
    name: "Amber Americano",
    family: "signatures",
    category: "coffee",
    tagline: "Long, bright, unhurried.",
    description:
      "Two shots opened with hot water and finished with a strip of orange peel — the long version of our espresso, for the second hour.",
    flavour: "Cocoa, warm citrus oil, clean finish.",
    ingredients: ["Double espresso", "Hot water", "Orange peel"],
    preparation: "Water first, espresso poured over, peel twisted above the cup.",
    visual: "Dark and glossy with an amber edge where the light gets in.",
    customisation: ["Extra shot", "Longer pour"],
    presentation: "filter",
    image: "/images/concepts/amber-americano.jpg",
    alt: "Concept image: a long black coffee with an orange peel twist",
    badge: "signature concept",
  },
  {
    id: "slow-affogato",
    name: "The Slow Affogato",
    family: "signatures",
    category: "kitchen",
    tagline: "Dessert with a deadline.",
    description:
      "A scoop of vanilla gelato drowned in a hot double espresso and served before it melts. Stir once, then decide.",
    flavour: "Hot bitter, cold sweet, melting into caramel cream.",
    ingredients: ["Vanilla gelato", "Double espresso"],
    preparation: "Shot pulled to order and poured at the table.",
    visual: "Cream clouds breaking through dark coffee — serve immediately.",
    customisation: ["Extra shot"],
    presentation: "mocha",
    image: "/images/concepts/slow-affogato.jpg",
    alt: "Concept image: espresso pouring over vanilla gelato in a glass",
    badge: "signature concept",
  },

  /* ---------- Seasonal Collection ---------- */
  {
    id: "spiced-pear-cold-brew",
    name: "Spiced Pear Cold Brew",
    family: "seasonal",
    category: "cold",
    tagline: "Autumn, over ice.",
    description:
      "Slow-steeped coffee shaken with pear syrup and a whisper of cinnamon, poured over ice. The cold-weather cold brew.",
    flavour: "Ripe pear, cinnamon bark, cocoa finish.",
    ingredients: ["Cold brew coffee", "Pear syrup", "Cinnamon", "Ice"],
    preparation: "Shaken cold for twelve seconds and strained over fresh ice.",
    visual: "Amber liquid, clear ice, a thin foam collar.",
    customisation: ["Less ice", "Sweetness level"],
    presentation: "iced",
    image: "/images/concepts/spiced-pear-cold-brew.jpg",
    alt: "Concept image: an amber iced coffee with cinnamon over ice",
    badge: "seasonal concept",
    seasonal: true,
  },
  {
    id: "toasted-sesame-latte",
    name: "Toasted Sesame Latte",
    family: "seasonal",
    category: "coffee",
    tagline: "Nutty, toasted, quietly strange.",
    description:
      "Espresso with a spoon of black-sesame paste and steamed milk — savoury, roasty, and better than it sounds.",
    flavour: "Toasted sesame, malt, dark caramel.",
    ingredients: ["Double espresso", "Black sesame paste", "Steamed milk"],
    preparation: "Paste loosened under the shot, milk poured straight through.",
    visual: "Grey-beige swirl with a dark crema edge.",
    customisation: ["Milk choice", "Extra sesame"],
    presentation: "latte",
    image: "/images/concepts/toasted-sesame-latte.jpg",
    alt: "Concept image: a sesame latte with a swirled grey-beige surface",
    badge: "seasonal concept",
    seasonal: true,
  },

  /* ---------- Tea & Refreshments ---------- */
  {
    id: "mint-honey-iced-tea",
    name: "Mint & Honey Iced Tea",
    family: "tea",
    category: "cold",
    tagline: "The cold reset.",
    description:
      "Black tea steeped strong with fresh mint, sweetened with wildflower honey, and poured over ice with a squeeze of lemon.",
    flavour: "Cool mint, honey, lemon lift.",
    ingredients: ["Black tea", "Fresh mint", "Wildflower honey", "Lemon", "Ice"],
    preparation: "Brewed hot, chilled fast, poured to order.",
    visual: "Clear amber-gold with a mint leaf at the top.",
    customisation: ["Less sweet", "No lemon"],
    presentation: "tea",
    image: "/images/concepts/mint-honey-iced-tea.jpg",
    alt: "Concept image: iced mint tea with lemon in a tall glass",
    badge: "tea concept",
  },
  {
    id: "house-chai-latte",
    name: "House Chai Latte",
    family: "tea",
    category: "coffee",
    tagline: "Spiced the way it should be.",
    description:
      "Black tea simmered with cardamom, ginger and clove, finished with steamed milk. Made in the kitchen, not poured from a carton.",
    flavour: "Green cardamom, ginger heat, creamy finish.",
    ingredients: ["Black tea", "Cardamom", "Ginger", "Clove", "Steamed milk"],
    preparation: "Simmered five minutes, strained, milk steamed in.",
    visual: "Warm tan surface with a soft foam cap.",
    customisation: ["Milk choice", "Extra spice"],
    presentation: "latte",
    image: "/images/concepts/house-chai-latte.jpg",
    alt: "Concept image: a spiced chai latte with foam in a ceramic cup",
    badge: "tea concept",
  },
];

/** The proposed catalogue. Browseable, never orderable — see the file header. */
export const PROPOSED_ITEMS: readonly ProposedItem[] = CONCEPTS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  family: seed.family,
  category: seed.category,
  priceCents: null,
  status: "proposed",
  tagline: seed.tagline,
  description: seed.description,
  flavour: seed.flavour,
  ingredients: seed.ingredients,
  preparation: seed.preparation,
  visual: seed.visual,
  customisation: seed.customisation,
  presentation: seed.presentation,
  image: seed.image,
  // Concept images are generated at 4:3; dimensions must match the files.
  width: 1024,
  height: 768,
  alt: seed.alt,
  ...(seed.badge ? { badge: seed.badge } : {}),
  ...(seed.seasonal ? { seasonal: true } : {}),
}));

export function getProposedById(id: string): ProposedItem | undefined {
  return PROPOSED_ITEMS.find((item) => item.id === id);
}

/** Proposed items grouped in family order, skipping empty families. */
export function proposedByFamily(): { family: ProposedFamily; items: ProposedItem[] }[] {
  const order: ProposedFamily[] = ["signatures", "seasonal", "tea"];
  return order
    .map((family) => ({ family, items: PROPOSED_ITEMS.filter((item) => item.family === family) }))
    .filter((group) => group.items.length > 0);
}
