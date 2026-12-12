import type { DrinkPresentation, MenuItem } from "@/features/menu/types";

/**
 * The quiz's matching rules — pure, so they can be tested without rendering
 * anything.
 *
 * The scores are built entirely from menu facts: how a drink is presented
 * (its build), and what its verified name and description say about it.
 * There is no hidden product data and nothing invented; the same inputs always
 * produce the same ranking.
 */

export type QuizAnswers = {
  style?: "milky" | "strong" | "cold" | "nocoffee";
  sweetness?: "sweet" | "straight";
  food?: "drinkonly" | "withfood";
};

type Traits = { milky: number; strong: number; cold: number; sweet: number };

/** How each build tends to drink — presentation-level, not product-level. */
const BY_PRESENTATION: Record<Exclude<DrinkPresentation, "none">, Traits> = {
  espresso: { milky: 0, strong: 3, cold: 0, sweet: 0 },
  filter: { milky: 0, strong: 3, cold: 0, sweet: 0 },
  latte: { milky: 3, strong: 1, cold: 0, sweet: 0 },
  cappuccino: { milky: 2.5, strong: 2, cold: 0, sweet: 0 },
  mocha: { milky: 2.5, strong: 1, cold: 0, sweet: 1.5 },
  tea: { milky: 1, strong: 0.5, cold: 0, sweet: 0 },
  iced: { milky: 0.5, strong: 1.5, cold: 3, sweet: 0 },
};

/** Sweet-leaning wording on a verified card — honey, maple, vanilla, salted. */
const SWEET_WORDS = /honey|maple|vanilla|salted|caramel|toasted/i;

/** Traits for one verified drink. */
export function traitsFor(item: MenuItem): Traits {
  const base =
    item.presentation && item.presentation !== "none"
      ? BY_PRESENTATION[item.presentation]
      : { milky: 0, strong: 0, cold: 0, sweet: 0 };

  const text = `${item.name} ${item.description} ${item.tagline ?? ""}`;
  const sweetFromCard = SWEET_WORDS.test(text) ? 2 : 0;

  return {
    ...base,
    sweet: base.sweet + sweetFromCard,
  };
}

/**
 * How well a drink fits the answers. Higher is better; only verified drinks
 * are ever passed in (the caller filters the catalogue), so a proposed item
 * can never win a recommendation.
 */
export function scoreMatch(item: MenuItem, answers: QuizAnswers): number {
  const traits = traitsFor(item);
  let score = 0;

  switch (answers.style) {
    case "milky":
      score += traits.milky * 3 - traits.cold;
      break;
    case "strong":
      score += traits.strong * 3 - traits.milky * 1.5;
      break;
    case "cold":
      score += traits.cold * 3 - traits.milky;
      break;
    default:
      // "Something without coffee" is handled before scoring ever runs;
      // an unanswered style should not accidentally crown a winner.
      if (!answers.style) return -1;
      score += traits.strong + traits.milky;
  }

  score += answers.sweetness === "sweet" ? traits.sweet * 2 : 0;
  score += answers.sweetness === "straight" ? traits.strong : 0;

  // Food doesn't change the drink ranking — it only adds a pairing in the
  // result copy — so it deliberately scores nothing here.
  return score;
}
