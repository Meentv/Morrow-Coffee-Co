import { describe, expect, it } from "vitest";

import { isProposed, isVerified, type CatalogueEntry } from "./types";
import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";

/**
 * The truth split — the single most important invariant in the rebuild.
 *
 * Verified products carry integer prices and can be ordered. Proposed
 * concepts carry `priceCents: null` and `status: "proposed"` and can never
 * reach the cart. These tests are the tripwire: if anyone "activates" a
 * proposal by giving it a price, or strips the status field from the
 * catalogue, this suite fails before the site can ship the lie.
 */
describe("menu truth split", () => {
  it("marks every catalogue item verified with an integer price", () => {
    expect(MENU_ITEMS.length).toBeGreaterThan(0);
    for (const item of MENU_ITEMS) {
      expect(item.status, item.id).toBe("verified");
      expect(Number.isInteger(item.priceCents), item.id).toBe(true);
      expect(item.priceCents, item.id).toBeGreaterThan(0);
    }
  });

  it("keeps every proposal unpriced and labelled", () => {
    expect(PROPOSED_ITEMS.length).toBeGreaterThan(0);
    for (const item of PROPOSED_ITEMS) {
      expect(item.status, item.id).toBe("proposed");
      expect(item.priceCents, item.id).toBeNull();
    }
  });

  it("gives the two sets disjoint ids so a concept can never shadow a product", () => {
    const verifiedIds = new Set(MENU_ITEMS.map((item) => item.id));
    for (const item of PROPOSED_ITEMS) {
      expect(verifiedIds.has(item.id), item.id).toBe(false);
    }
  });

  it("narrows with the type guards", () => {
    const mixed: CatalogueEntry[] = [...MENU_ITEMS, ...PROPOSED_ITEMS];
    const verified = mixed.filter(isVerified);
    const proposed = mixed.filter(isProposed);
    expect(verified).toHaveLength(MENU_ITEMS.length);
    expect(proposed).toHaveLength(PROPOSED_ITEMS.length);
    // Narrowing is real: a proposed item is not assignable to MenuItem.
    for (const item of proposed) {
      expect(item.priceCents).toBeNull();
    }
  });

  it("keeps proposed images on the page but never as cart input", () => {
    // Purchasable requires priceCents: number — the structural reason a
    // proposal cannot be passed to addItem. Assert the data would fail that
    // shape at runtime too.
    for (const item of PROPOSED_ITEMS) {
      const asPurchasable = item as unknown as { priceCents: unknown };
      expect(typeof asPurchasable.priceCents).toBe("object"); // null
      expect(asPurchasable.priceCents).toBeNull();
    }
  });
});
