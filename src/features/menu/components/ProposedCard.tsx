import { Link } from "react-router-dom";

import { ProductImage } from "./ProductImage";
import { PROPOSED_FAMILY_LABELS, type ProposedItem } from "../types";

/**
 * A proposed menu concept.
 *
 * Visibly a different species from a MenuCard: dashed edge, a PROPOSED stamp
 * on the photo, no price (there is none), and no add button — because none of
 * these products exists yet. The card exists to let the owner (and the
 * visitor) fall in love with an idea, not to sell it.
 */
export function ProposedCard({ item }: { item: ProposedItem }) {
  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-card border border-dashed border-gold/60 bg-ivory"
      aria-labelledby={`concept-${item.id}-name`}
    >
      <div className="relative">
        <ProductImage
          src={item.image}
          alt={item.alt}
          width={item.width}
          height={item.height}
          className="aspect-[4/3] w-full"
          imgClassName="group-hover:scale-[1.05] duration-[600ms] ease-brand motion-reduce:transform-none"
          sizes="(max-width: 640px) 92vw, (max-width: 1060px) 46vw, 30vw"
        />
        <span className="absolute top-[11px] left-[11px] rounded-full border border-espresso/40 bg-ivory/94 px-[11px] py-[5px] text-[9.5px] font-bold tracking-[0.12em] text-espresso uppercase backdrop-blur-sm">
          Proposed
        </span>
        {item.seasonal ? (
          <span className="absolute top-[11px] right-[11px] rounded-full bg-espresso/88 px-[11px] py-[5px] text-[9.5px] font-bold tracking-[0.1em] text-cream uppercase">
            Seasonal
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-[18px]">
        <span className="text-[10px] font-bold tracking-[0.16em] text-gold-ink uppercase">
          {PROPOSED_FAMILY_LABELS[item.family]}
        </span>
        <h3
          id={`concept-${item.id}-name`}
          className="mt-2 mb-[7px] text-[19px] leading-tight tracking-[-0.04em]"
        >
          {item.name}
        </h3>
        <p className="mb-2 font-display text-[14px] text-muted-strong italic">{item.tagline}</p>
        <p className="flex-1 text-[13px] leading-[1.65] text-muted-strong">{item.description}</p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3.5">
          <span className="text-[12px] font-semibold text-muted-strong">Price on approval</span>
          <Link
            to={`/menu/${item.id}`}
            className="border-b border-line pb-px text-[13px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
          >
            View concept →
          </Link>
        </div>
      </div>
    </article>
  );
}
