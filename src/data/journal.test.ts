import { describe, expect, it } from "vitest";

import { getJournalEntry, journalLatest } from "./journal";
import { getMenuItemById } from "./menu";

/**
 * Journal data invariants. The content rule for this project is that the
 * journal carries original brewing knowledge in the brand voice - no invented
 * people, awards or company history - which is a writing constraint rather
 * than something a test can prove. What a test CAN prove is the structural
 * half: unique slugs, real dates, bodies that exist, and related-product
 * links that resolve.
 */
describe("journal data", () => {
  const entries = journalLatest();

  it("ships a small, finite set of entries", () => {
    expect(entries.length).toBeGreaterThanOrEqual(3);
    expect(entries.length).toBeLessThanOrEqual(12);
  });

  it("has unique, url-safe slugs", () => {
    const slugs = entries.map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("has complete editorial metadata on every entry", () => {
    for (const entry of entries) {
      expect(entry.title.length).toBeGreaterThan(10);
      expect(entry.dek.length).toBeGreaterThan(20);
      expect(entry.section.length).toBeGreaterThan(0);
      expect(entry.readMinutes).toBeGreaterThan(0);
      expect(entry.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.body.length).toBeGreaterThanOrEqual(3);
      expect(entry.body.every((paragraph) => paragraph.trim().length > 0)).toBe(true);
    }
  });

  it("resolves entries by slug and returns undefined for unknown slugs", () => {
    const first = entries[0]!;
    expect(getJournalEntry(first.slug)?.title).toBe(first.title);
    expect(getJournalEntry("does-not-exist")).toBeUndefined();
    expect(getJournalEntry("")).toBeUndefined();
  });

  it("keeps newest-first ordering by publishedAt", () => {
    const dates = entries.map((entry) => entry.publishedAt);
    const sorted = [...dates].sort().reverse();
    expect(dates).toEqual(sorted);
  });

  it("only links to products that exist", () => {
    for (const entry of entries) {
      if (entry.relatedItemId) {
        expect(getMenuItemById(entry.relatedItemId), entry.slug).toBeTruthy();
      }
    }
  });
});
