import { useState } from "react";
import { Link } from "react-router-dom";

import { ProductImage } from "@/features/menu/components/ProductImage";
import { useCartStore } from "@/features/cart/store/cart.store";
import { toast } from "@/components/feedback/toast.store";
import { formatCents } from "@/lib/currency";
import { MENU_ITEMS } from "@/data/menu";
import { scoreMatch, type QuizAnswers } from "../matching";

/**
 * "Your Next Cup" — three questions, real menu answers.
 *
 * Everything it recommends is a verified product with a verified price; the
 * scoring runs over menu facts (how the drink is built, what it says on the
 * card), not over invented attributes. "Something without coffee" gets an
 * honest answer instead of a fake match: the menu has no confirmed non-coffee
 * drink yet, and the concepts page does.
 *
 * No personal data is collected — the answers never leave the browser and
 * aren't stored anywhere.
 */

type Question = {
  id: keyof QuizAnswers;
  prompt: string;
  options: { id: string; label: string }[];
};

const QUESTIONS: readonly Question[] = [
  {
    id: "style",
    prompt: "How do you take it?",
    options: [
      { id: "milky", label: "Milky and smooth" },
      { id: "strong", label: "Short and strong" },
      { id: "cold", label: "Cold and long" },
      { id: "nocoffee", label: "Something without coffee" },
    ],
  },
  {
    id: "sweetness",
    prompt: "Sweet, or straight up?",
    options: [
      { id: "sweet", label: "A little sweet" },
      { id: "straight", label: "Straight up" },
    ],
  },
  {
    id: "food",
    prompt: "Just the drink, or something with it?",
    options: [
      { id: "drinkonly", label: "Just the drink" },
      { id: "withfood", label: "Something to eat too" },
    ],
  },
];

const DRINKS = MENU_ITEMS.filter((item) => item.presentation && item.presentation !== "none");

export function NextCupQuiz() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});

  const complete = step >= QUESTIONS.length;
  const current = QUESTIONS[step];

  const choose = (questionId: keyof QuizAnswers, optionId: string) => {
    setAnswers((previous) => ({ ...previous, [questionId]: optionId }));
    setStep((previous) => previous + 1);
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div className="mb-[clamp(30px,4vw,48px)] overflow-hidden rounded-card-lg border border-line bg-cream-2/70">
      <div className="flex flex-wrap items-center justify-between gap-4 px-[clamp(20px,3vw,32px)] py-[clamp(18px,2.5vw,24px)]">
        <div>
          <p className="spec-label">your next cup</p>
          <h2 className="mt-1.5 text-[clamp(1.35rem,2.8vw,1.9rem)]">
            Three questions. One good suggestion.
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="next-cup-quiz"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-5 text-[13px] font-semibold text-cream transition-colors hover:bg-gold hover:text-espresso"
        >
          {open ? "Close quiz" : "Find my cup"}
          <span aria-hidden="true">{open ? "↑" : "↓"}</span>
        </button>
      </div>

      {open ? (
        <div
          id="next-cup-quiz"
          className="border-t border-line px-[clamp(20px,3vw,32px)] py-[clamp(22px,3vw,32px)]"
        >
          {!complete && current ? (
            <fieldset key={current.id} className="border-0 p-0">
              <legend className="mb-4 text-[clamp(1.2rem,2.4vw,1.6rem)] font-bold tracking-[-0.03em]">
                <span className="mr-3 text-[11px] font-semibold tracking-[0.16em] text-muted-strong uppercase">
                  {step + 1} / {QUESTIONS.length}
                </span>
                {current.prompt}
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {current.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => choose(current.id, option.id)}
                    className="min-h-[46px] rounded-full border border-espresso/25 bg-white px-6 text-[14px] font-semibold text-espresso transition-colors hover:border-espresso hover:bg-espresso hover:text-cream"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((previous) => Math.max(0, previous - 1))}
                  className="mt-6 border-b border-line pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  ← Back
                </button>
              ) : null}
            </fieldset>
          ) : (
            <QuizResult answers={answers} onRestart={restart} />
          )}
        </div>
      ) : null}
    </div>
  );
}

function QuizResult({ answers, onRestart }: { answers: QuizAnswers; onRestart: () => void }) {
  const addItem = useCartStore((state) => state.addItem);

  if (answers.style === "nocoffee") {
    return (
      <div>
        <h3 className="text-[clamp(1.3rem,2.6vw,1.7rem)]">The honest answer first.</h3>
        <p className="mt-3 max-w-[60ch] text-[14.5px] leading-[1.75] text-muted-strong">
          We don&rsquo;t have a confirmed non-coffee drink on the menu yet — the tea list is still a
          set of concepts waiting for approval. Have a look at{" "}
          <Link to="/menu#concepts" className="border-b border-line font-semibold text-espresso">
            the concepts
          </Link>
          , or come by the counter and we&rsquo;ll make you something warm.
        </p>
        <ResultActions onRestart={onRestart} />
      </div>
    );
  }

  const ranked = [...DRINKS]
    .map((item) => ({ item, score: scoreMatch(item, answers) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const pairing =
    answers.food === "withfood"
      ? MENU_ITEMS.find((item) => item.id === "butter-croissant")
      : undefined;

  return (
    <div>
      <h3 className="text-[clamp(1.3rem,2.6vw,1.7rem)]">
        Based on that, start with {ranked[0]?.item.name ?? "the house filter"}.
      </h3>
      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-[1.75] text-muted-strong">
        {reasonFor(answers)}.
        {pairing
          ? ` And since you're eating: the ${pairing.name.toLowerCase()} is the usual companion.`
          : ""}
      </p>

      <ul className="mt-6 grid gap-4 min-[640px]:grid-cols-2">
        {ranked.map(({ item }) => (
          <li key={item.id} className="flex gap-4 rounded-card border border-line bg-white p-3.5">
            <ProductImage
              src={item.image}
              alt={item.alt}
              width={item.width}
              height={item.height}
              className="size-20 shrink-0 rounded-tile"
              sizes="80px"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={`/menu/${item.id}`}
                className="block truncate text-[15.5px] font-bold tracking-[-0.02em] hover:text-gold-ink"
              >
                {item.name}
              </Link>
              <p className="mt-0.5 truncate text-[12.5px] text-muted-strong">
                {formatCents(item.priceCents)} · {item.tagline ?? item.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  addItem(item);
                  toast.success(`${item.name} added to your basket`);
                }}
                className="mt-2 rounded-full bg-espresso px-3.5 py-1.5 text-[12px] font-semibold text-cream transition-colors hover:bg-gold hover:text-espresso"
              >
                Add to basket
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ResultActions onRestart={onRestart} />
    </div>
  );
}

function ResultActions({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-5">
      <Link
        to="/menu"
        className="border-b border-line pb-px text-[14px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
      >
        See the full menu →
      </Link>
      <button
        type="button"
        onClick={onRestart}
        className="border-b border-transparent pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
      >
        Answer again
      </button>
    </div>
  );
}

function reasonFor(answers: QuizAnswers): string {
  switch (answers.style) {
    case "milky":
      return "You like it milky, so the silkiest pours on the menu come first";
    case "strong":
      return "Short and strong is the brief, so the espresso end of the list leads";
    case "cold":
      return "Cold and long wins: the slow-steeped glasses are the ones to try first";
    default:
      return "Here's what fits";
  }
}
