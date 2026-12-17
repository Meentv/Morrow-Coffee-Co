/**
 * Date formatting that does not touch `Date` parsing.
 *
 * The journal stores ISO dates (yyyy-mm-dd) as plain strings. Parsing those
 * with `new Date()` invites timezone drift - "2025-05-14" becomes the 13th
 * in negative offsets - so the month name is looked up instead.
 */

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** ISO (yyyy-mm-dd) → "14 May 2025". Returns the input unchanged if malformed. */
export function formatJournalDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  const monthName = month ? MONTHS[Number(month) - 1] : undefined;
  if (!year || !monthName || !day) return iso;
  return `${Number(day)} ${monthName} ${year}`;
}
