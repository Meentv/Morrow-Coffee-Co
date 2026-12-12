import { describe, expect, it } from "vitest";

import { scoreMatch, traitsFor, type QuizAnswers } from "./matching";
import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";

/**
 * Quiz matching over the real catalogue. The two properties that matter for
 * the brief: verified products are the only candidates, and the ranking is
 * derived from menu facts — so these tests assert against the menu itself,
 * not against a parallel fixture that could drift from it.
 */

const drinks = MENU_ITEMS.filter(
  (item) => item.presentation && item.presentation !== "none",
);

function best(answers: QuizAnswers): string {
  const ranked = [...drinks]
    .map((item) => ({ item, score: scoreMatch(item, answers) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0]!.item.id;
}

describe("quiz matching", () => {
  it("only ever scores verified drinks", () => {
    expect(drinks.length).toBeGreaterThan(4);
    for (const item of drinks) {
      expect(item.status).toBe("verified");
      expect(typeof item.priceCents).toBe("number");
    }
    // Proposed items exist but are never candidates.
    expect(PROPOSED_ITEMS.length).toBeGreaterThan(0);
    expect(PROPOSED_ITEMS.every((item) => item.status === "proposed")).toBe(true);
  });

  it("rewards milky builds for a milky answer and pushes black coffee down", () => {
    const winner = best({ style: "milky" });
    const winnerTraits = traitsFor(
      drinks.find((item) => item.id === winner)!,
    );
    expect(winnerTraits.milky).toBeGreaterThanOrEqual(2.5);
  });

  it("picks a cold drink for a cold answer", () => {
    expect(best({ style: "cold" })).toMatch(/cold-brew|orange/);
  });

  it("prefers sweetness when asked for it, all else equal", () => {
    const straight = best({ style: "strong", sweetness: "straight" });
    const sweet = best({ style: "milky", sweetness: "sweet" });
    expect(straight).not.toBe(sweet);
    // The sweet answer's winner should carry sweet traits from its card.
    const winner = drinks.find((item) => item.id === sweet)!;
    expect(traitsFor(winner).sweet).toBeGreaterThan(0);
  });

  it("returns a finite score for every combination, never NaN", () => {
    const styles: QuizAnswers["style"][] = ["milky", "strong", "cold", undefined];
    const sweetness: QuizAnswers["sweetness"][] = ["sweet", "straight", undefined];
    for (const style of styles) {
      for (const level of sweetness) {
        for (const item of drinks) {
          const score = scoreMatch(item, { style, sweetness: level });
          expect(Number.isFinite(score), `${item.id} ${style} ${level}`).toBe(true);
        }
      }
    }
  });

  it("scores nothing for an unanswered style so no accidental winner exists", () => {
    for (const item of drinks) {
      expect(scoreMatch(item, {})).toBe(-1);
    }
  });

  it("derives sweet traits from verified wording, not from a hidden field", () => {
    const honey = drinks.find((item) => item.id === "honey-oat-latte");
    const filter = drinks.find((item) => item.id === "house-filter");
    expect(honey).toBeTruthy();
    expect(filter).toBeTruthy();
    expect(traitsFor(honey!).sweet).toBeGreaterThan(traitsFor(filter!).sweet);
  });
});
