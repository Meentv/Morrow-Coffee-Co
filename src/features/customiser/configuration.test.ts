import { describe, expect, it } from "vitest";

import {
  configureToPurchasable,
  configurationId,
  configurationLabel,
  defaultSelections,
  isValidConfiguration,
  selectedChoices,
  totalPriceCents,
  unitPriceCents,
} from "./configuration";
import type { MenuItem, MenuOptionGroup } from "@/features/menu/types";

/**
 * The configuration engine, tested against a fixture item rather than shipped
 * data: these rules must hold for whatever options Morrow approves later, not
 * accidentally for today's catalogue.
 */

const SIZE_GROUP: MenuOptionGroup = {
  id: "size",
  label: "Size",
  required: true,
  choices: [
    { id: "small", label: "Small", priceDeltaCents: 0 },
    { id: "large", label: "Large", priceDeltaCents: 100 },
  ],
};

const MILK_GROUP: MenuOptionGroup = {
  id: "milk",
  label: "Milk",
  required: false,
  choices: [
    { id: "whole", label: "Whole", priceDeltaCents: 0 },
    { id: "oat", label: "Oat", priceDeltaCents: 60 },
  ],
};

const fixture: MenuItem = {
  id: "fixture-latte",
  name: "Fixture Latte",
  category: "coffee",
  priceCents: 500,
  image: "/images/fixture.jpg",
  width: 100,
  height: 100,
  alt: "fixture",
  description: "A fixture.",
  status: "verified",
  options: [SIZE_GROUP, MILK_GROUP],
};

const plainFixture: MenuItem = { ...fixture, id: "plain", options: undefined };

describe("configuration engine", () => {
  it("defaults required groups to their first choice and leaves optional groups open", () => {
    const defaults = defaultSelections(fixture);
    expect(defaults.size).toBe("small");
    expect(defaults.milk).toBeUndefined();
  });

  it("treats a plain item (no option groups) as always valid", () => {
    expect(isValidConfiguration(plainFixture, {})).toBe(true);
    expect(unitPriceCents(plainFixture, {})).toBe(500);
  });

  it("blocks a required group that is unresolved", () => {
    expect(isValidConfiguration(fixture, {})).toBe(false);
    expect(isValidConfiguration(fixture, { milk: "oat" })).toBe(false);
    expect(isValidConfiguration(fixture, { size: "large" })).toBe(true);
  });

  it("ignores unknown choice ids instead of charging for them", () => {
    const selections = { size: "small", milk: "unicorn" };
    expect(isValidConfiguration(fixture, selections)).toBe(true);
    expect(selectedChoices(fixture, selections)).toHaveLength(1);
    expect(unitPriceCents(fixture, selections)).toBe(500);
  });

  it("adds integer-cent deltas without float drift", () => {
    expect(unitPriceCents(fixture, { size: "large", milk: "oat" })).toBe(660);
    expect(totalPriceCents(fixture, { size: "large" }, 3)).toBe(1800);
    // Repeating the same sum must stay exact.
    for (let index = 0; index < 50; index += 1) {
      expect(totalPriceCents(fixture, { size: "large", milk: "oat" }, 7)).toBe(4620);
    }
  });

  it("treats a non-positive quantity as zero, not as free stuff", () => {
    expect(totalPriceCents(fixture, { size: "small" }, 0)).toBe(0);
    expect(totalPriceCents(fixture, { size: "small" }, -4)).toBe(0);
  });

  it("gives the same configuration the same id and a different one a different id", () => {
    const a = configurationId(fixture, { size: "large", milk: "oat" });
    const b = configurationId(fixture, { milk: "oat", size: "large" });
    const c = configurationId(fixture, { size: "large", milk: "whole" });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a.startsWith("fixture-latte__")).toBe(true);
  });

  it("labels a configuration in human words", () => {
    expect(configurationLabel(fixture, { size: "large", milk: "oat" })).toContain("Fixture Latte");
    expect(configurationLabel(fixture, { size: "large" })).toContain("Large");
  });

  it("refuses to produce a purchasable when required options are missing", () => {
    expect(configureToPurchasable(fixture, { selections: {}, quantity: 1 })).toBeNull();
    const ready = configureToPurchasable(fixture, {
      selections: { size: "large", milk: "oat" },
      quantity: 2,
    });
    expect(ready).not.toBeNull();
    expect(ready?.priceCents).toBe(660);
    expect(ready?.name).toContain("Fixture Latte");
  });
});
