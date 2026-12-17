import type { MenuItem, MenuOptionChoice, Purchasable } from "@/features/menu/types";
import { lineTotalCents } from "@/lib/currency";

export type Configuration = {
  selections: Record<string, string>;
  quantity: number;
};

export const DEFAULT_CONFIGURATION: Configuration = { selections: {}, quantity: 1 };

export function defaultSelections(item: MenuItem): Record<string, string> {
  const selections: Record<string, string> = {};
  for (const group of item.options ?? []) {
    const first = group.choices[0];
    if (group.required && first) selections[group.id] = first.id;
  }
  return selections;
}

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

export function isValidConfiguration(item: MenuItem, selections: Record<string, string>): boolean {
  for (const group of item.options ?? []) {
    if (!group.required) continue;
    const choiceId = selections[group.id];
    if (!choiceId || !group.choices.some((choice) => choice.id === choiceId)) return false;
  }
  return true;
}

export function configurationId(item: MenuItem, selections: Record<string, string>): string {
  const resolved = selectedChoices(item, selections);
  if (resolved.length === 0) return item.id;
  const suffix = Object.keys(selections)
    .sort()
    .map((groupId) => `${groupId}-${selections[groupId]}`)
    .join("__");
  return `${item.id}__${suffix}`;
}

export function configurationLabel(item: MenuItem, selections: Record<string, string>): string {
  const labels = selectedChoices(item, selections).map((choice) => choice.label);
  return [item.name, ...labels].join(" · ");
}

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
