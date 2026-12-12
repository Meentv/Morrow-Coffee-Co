# Menu Proposals — the concept menu

**Nothing on this page is a product.** These are original drink concepts
proposed by the redesign. They appear on the site inside a clearly labelled
section (`/menu#concepts`) with no prices, no add-to-cart, and a stamp on
every photo. They become real only if the owner approves the recipe **and**
sets the price.

Source of truth: `src/data/menuProposed.ts`. Activation steps at the bottom.

## Signatures

| #   | Concept             | Tagline                                | Flavour direction                             | Build                                                            |
| --- | ------------------- | -------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| 1   | **Daybreak Latte**  | The first ten minutes, poured.         | toasted butter, brown sugar, soft malt        | double espresso, steamed milk, brown-butter honey, sea salt      |
| 2   | **Velvet Mocha**    | Chocolate that behaves like coffee.    | 70% cocoa, espresso bitterness, toasted nib   | double espresso, dark chocolate ganache, steamed milk, cocoa nib |
| 3   | **Amber Americano** | Long, bright, orange-peel finish.      | amber crema, citrus oil, clean finish         | hot water first, espresso poured over, orange peel               |
| 4   | **Slow Affogato**   | Dessert that still tastes like coffee. | vanilla, crema bitterness, cold-warm contrast | vanilla gelato, double espresso poured at the table              |

## Seasonal collection (gated by `SEASONAL_DROP.active`)

| #   | Concept                   | Tagline                         | Flavour direction                    | Build                                            |
| --- | ------------------------- | ------------------------------- | ------------------------------------ | ------------------------------------------------ |
| 5   | **Spiced Pear Cold Brew** | Autumn in a tall glass.         | stewed pear, cinnamon, cold espresso | 18h cold brew, spiced pear syrup, cinnamon stick |
| 6   | **Toasted Sesame Latte**  | Nutty, roasty, faintly savoury. | toasted sesame, malt, soft finish    | espresso, steamed milk, toasted sesame cream     |

## Tea & refreshments

| #   | Concept                 | Tagline                       | Flavour direction                  | Build                                           |
| --- | ----------------------- | ----------------------------- | ---------------------------------- | ----------------------------------------------- |
| 7   | **Mint Honey Iced Tea** | The afternoon reset.          | fresh mint, honey, cold-brewed tea | black tea, honey, mint, lemon                   |
| 8   | **House Chai Latte**    | Spices that wake up the milk. | cardamom, cinnamon, clove          | house chai spice, steamed milk, espresso option |

## What ships with each concept today

- Concept card (`ProposedCard`): photo + PROPOSED stamp + tagline + "Price on approval".
- Concept sheet (`/menu/:id`): flavour, build, preparation, visual direction,
  "if it were approved" customisation list, contact link. No price, no cart.
- Search: findable, labelled "Proposed concept — not on the menu".
- Seasonal family: hidden entirely when the seasonal switch is off.

## Activation checklist (owner + engineer, together)

1. Decide recipe and price (integer cents) for each approved concept.
2. Move the entry from `menuProposed.ts` to `menu.ts` with
   `status: "verified"` and a real `priceCents` — the type system forces the
   rest (image dims, alt, description are already written).
3. Add the product photo (or keep the concept image — owner's call; AI-
   generated concept images are disclosed in `docs/IMAGE_AUDIT.md`).
4. Run `npm run typecheck && npm run lint && npm run test` — the truth-split
   suite must stay green.
5. Rejected concepts: delete the entry; nothing else references it.

**Never** activate a concept by editing only the price field — the tripwire
tests exist precisely to force the deliberate move.
