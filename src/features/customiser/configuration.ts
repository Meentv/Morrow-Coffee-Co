/**
 * Drink configuration engine.
 *
 * Turns a menu item plus a set of option selections into exactly the three
 * things the cart needs: an integer price, a stable line id, and a label.
 *
 * Why this exists even though no verified product declares options today:
 * the original menu has none (no sizes, no milk tiers, no upcharges), and
 * inventing them would be inventing prices. The engine and its tests are
 * real; the data is the part that waits for approval. When `MenuItem.options`
 * fills in, the customiser renders groups through this code with no further
 * changes.
 *
 * Rules enforced here, not in the UI:
 *  - unknown option ids are ignored rather than priced;
 *  - a required group without a valid selection makes the configuration
 *    invalid — never "valid with a surprise price";
 *  - price maths is integer cents only;
 *  - the cart id encodes every selection, so two different configurations of
 *     the same drink are two different basket lines (and the same
 *     configuration always merges).
 */

import type { MenuItem, MenuOptionChoice, Purchasable } from "@/features/menu/types";
import { lineTotalCents } from "@/lib/currency";

export type Configuration = {
  /** groupId → choiceId. */
  selections: Record<string, string>;
  quantity: number;
};

export const DEFAULT_CONFIGURATION: Configuration = { selections: {}, quantity: 1 };

/** Pre-select the first choice of each required group — a valid starting point. */
export function defaultSelections(item: MenuItem): Record<string, string> {
  const selections: Record<string, string> = {};
  for (const group of item.options ?? []) {
    const first = group.choices[0];
    if (group.required && first) selections[group.id] = first.id;
  }
  return selections;
}

/** Resolve the current selections to choice objects, in group order. */
export function selectedChoices(
  item: MenuItem,
  selections: Record<string, string>,
): MenuOptionChoice[] {
  const resolved: MenuOptionChoice[] = [];
  for (const group of item.options ?? []) {
    const choiceId = selections[group.id];
    if (!choiceId) continue;
    const choice = group.choices.find((candidate) => candidate.id === choiceId);
    if (choice) resolved.push(choice);
  }
  return resolved;
}

/** Unit price in cents: base + every approved delta. */
export function unitPriceCents(item: MenuItem, selections: Record<string, string>): number {
  const extra = selectedChoices(item, selections).reduce(
    (sum, choice) => sum + choice.priceDeltaCents,
    0,
  );
  return item.priceCents + extra;
}

export function totalPriceCents(
  item: MenuItem,
  selections: Record<string, string>,
  quantity: number,
): number {
  return lineTotalCents(unitPriceCents(item, selections), quantity);
}

/** Every required group must hold a selection that actually resolves. */
export function isValidConfiguration(item: MenuItem, selections: Record<string, string>): boolean {
  for (const group of item.options ?? []) {
    if (!group.required) continue;
    const choiceId = selections[group.id];
    if (!choiceId || !group.choices.some((choice) => choice.id === choiceId)) return false;
  }
  return true;
}

/**
 * Stable basket id for a configuration. Group ids are sorted so the same
 * choices always produce the same line, regardless of selection order.
 */
export function configurationId(item: MenuItem, selections: Record<string, string>): string {
  const resolved = selectedChoices(item, selections);
  if (resolved.length === 0) return item.id;
  const suffix = Object.keys(selections)
    .sort()
    .map((groupId) => `${groupId}-${selections[groupId]}`)
    .join("__");
  return `${item.id}__${suffix}`;
}

/** Cart name: the product plus its choices, e.g. "Honey Oat Latte · Oat · Large". */
export function configurationLabel(item: MenuItem, selections: Record<string, string>): string {
  const labels = selectedChoices(item, selections).map((choice) => choice.label);
  return [item.name, ...labels].join(" · ");
}

/**
 * The basket line for a configuration, or null when it cannot honestly be
 * added (invalid selections, or a proposal without a price).
 */
export function configureToPurchasable(
  item: MenuItem,
  configuration: Configuration,
): Purchasable | null {
  if (!isValidConfiguration(item, configuration.selections)) return null;
  return {
    id: configurationId(item, configuration.selections),
    name: configurationLabel(item, configuration.selections),
    priceCents: unitPriceCents(item, configuration.selections),
    image: item.image,
  };
}
