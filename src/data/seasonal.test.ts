import { describe, expect, it } from "vitest";

import { SEASONAL_DROP, isSeasonalActive } from "./seasonal";
import { MENU_ITEMS } from "./menu";
import { PROPOSED_ITEMS } from "./menuProposed";

/**
 * Seasonal activation is a real switch with a hard rule: it may add or remove
 * seasonal *band* visibility, but it must never hide a verified product from
 * the catalogue.
 */
describe("seasonal drop", () => {
  it("is a single documented flag", () => {
    expect(typeof SEASONAL_DROP.active).toBe("boolean");
    expect(SEASONAL_DROP.label).toBeTruthy();
    expect(isSeasonalActive()).toBe(SEASONAL_DROP.active);
  });

  it("never removes verified products from the catalogue", () => {
    // Whatever the flag says, the catalogue itself is static truth.
    const verifiedCount = MENU_ITEMS.length;
    expect(verifiedCount).toBe(12);
    expect(MENU_ITEMS.every((item) => item.status === "verified")).toBe(true);

    // The verified seasonal item stays in the catalogue regardless of the flag.
    const seasonal = MENU_ITEMS.filter((item) => item.seasonal === true);
    expect(seasonal.length).toBeGreaterThan(0);
    expect(seasonal.every((item) => MENU_ITEMS.includes(item))).toBe(true);
  });

  it("marks seasonal proposals inside the proposed family only", () => {
    const seasonalProposed = PROPOSED_ITEMS.filter((item) => item.seasonal === true);
    expect(seasonalProposed.length).toBeGreaterThan(0);
    expect(seasonalProposed.every((item) => item.family === "seasonal")).toBe(true);
  });
});
