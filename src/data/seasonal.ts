export const SEASONAL_DROP = {
  active: true,
  label: "Seasonal collection",
} as const;

export function isSeasonalActive(): boolean {
  return SEASONAL_DROP.active;
}
