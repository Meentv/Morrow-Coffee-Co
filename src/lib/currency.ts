export function formatCents(cents: number): string {
  if (!Number.isFinite(cents)) return "-";

  const rounded = Math.round(cents);
  const negative = rounded < 0;
  const absolute = Math.abs(rounded);
  const dollars = Math.trunc(absolute / 100);
  const remainder = absolute % 100;

  const formatted = `$${dollars.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
  return negative ? `-${formatted}` : formatted;
}

export function parseAmountToCents(input: string): number | null {
  const trimmed = input.trim().replace(/^\$/, "");
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;

  const [whole = "0", fraction = ""] = trimmed.split(".");
  const pennies = Number.parseInt(fraction.padEnd(2, "0"), 10);
  const dollars = Number.parseInt(whole, 10);

  if (!Number.isSafeInteger(dollars) || !Number.isSafeInteger(pennies)) return null;
  return dollars * 100 + pennies;
}

export function lineTotalCents(unitPriceCents: number, quantity: number): number {
  const qty = Math.max(0, Math.trunc(quantity));
  return Math.round(unitPriceCents) * qty;
}
