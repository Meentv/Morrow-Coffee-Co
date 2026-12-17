/**
 * Seasonal drop activation.
 *
 * A single flag the site reads - turning the seasonal collection off hides
 * the seasonal band and the seasonal concepts everywhere at once, with no
 * code changes. It never hides verified products from the main catalogue:
 * a product that is genuinely on the menu today stays orderable regardless
 * of what the showcase is doing.
 *
 * `active` is data, not a date: nobody has to remember to take the page
 * down, and nobody has to approve a cron job to put it back up.
 */

export const SEASONAL_DROP = {
  active: true,
  /** Shown on the seasonal band. Swap when the next collection is approved. */
  label: "Seasonal collection",
} as const;

export function isSeasonalActive(): boolean {
  return SEASONAL_DROP.active;
}
