import { Link } from "react-router-dom";

import { ProposedCard } from "./ProposedCard";
import { Reveal } from "@/components/ui/Reveal";
import { isSeasonalActive } from "@/data/seasonal";
import { PROPOSED_FAMILY_LABELS, type ProposedFamily } from "../types";
import { PROPOSED_ITEMS } from "@/data/menuProposed";

/**
 * The concept menu — every proposed product, grouped by family, behind one
 * unmistakable notice.
 *
 * This section is the difference between "an idea on a page" and "a product
 * for sale": the notice says it in plain language, the cards repeat it on
 * every photo, and nothing here can reach the cart because no entry carries a
 * price. Remove this section and the proposals simply stop being visible —
 * the activation switch lives in `PROPOSED_ITEMS`, not in the markup.
 */
export function ProposedConcepts({ id = "concepts" }: { id?: string }) {
  const visible = PROPOSED_ITEMS.filter(
    (item) => item.family !== "seasonal" || isSeasonalActive(),
  );

  const families: ProposedFamily[] = ["signatures", "seasonal", "tea"];
  const groups = families
    .map((family) => ({
      family,
      items: visible.filter((item) => item.family === family),
    }))
    .filter((group) => group.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <section
      id={id}
      aria-labelledby="concepts-heading"
      className="mt-[clamp(56px,8vw,104px)] scroll-mt-[calc(var(--header-h)+16px)] border-t border-line pt-[clamp(40px,6vw,72px)]"
    >
      <div className="rounded-card border border-gold/45 bg-ivory px-[clamp(20px,3vw,32px)] py-[clamp(20px,3vw,28px)]">
        <p className="spec-label text-gold-ink">concepts in development</p>
        <h2 id="concepts-heading" className="mt-2.5 text-[clamp(1.6rem,3.4vw,2.4rem)]">
          Ideas we&rsquo;d like your opinion on.
        </h2>
        <p className="mt-3 max-w-[62ch] text-[14px] leading-[1.75] text-muted-strong">
          These are original drink concepts proposed for the menu — not products, not prices, not
          orderable. Nothing here becomes real until Morrow approves the recipe and sets the
          price. Read them, tell us what you&rsquo;d try first, and watch this space.
        </p>
        <p className="mt-3 text-[13px] text-muted-strong">
          Want a say?{" "}
          <Link
            to="/contact"
            className="border-b border-line font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
          >
            Send us a note →
          </Link>
        </p>
      </div>

      {groups.map((group) => (
        <div key={group.family} className="mt-[clamp(36px,5vw,56px)]">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <h3 className="text-[clamp(1.3rem,2.6vw,1.8rem)]">
              {PROPOSED_FAMILY_LABELS[group.family]}
            </h3>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-muted-strong uppercase">
              {group.items.length} concept{group.items.length === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[1060px]:grid-cols-3">
            {group.items.map((item, index) => (
              <li key={item.id} className="flex">
                <Reveal className="flex w-full" delayMs={Math.min(index, 3) * 70}>
                  <ProposedCard item={item} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
