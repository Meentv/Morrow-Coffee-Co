import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

import { ProductImage } from "@/features/menu/components/ProductImage";
import { BeanBuyPanel } from "./BeanBuyPanel";
import { formatCents } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { variantPriceCents, type BeanProduct } from "@/data/beans";

/**
 * A bag of coffee on the shop grid.
 *
 * The variant choice (weight + grind) happens inline on the card rather than on
 * a separate product page, because each coffee has exactly two meaningful
 * choices and a full page would be four clicks deep for a $19 purchase. The
 * card still shows the full spec — origin, process, roast, tasting notes —
 * because that is what makes the purchase feel informed rather than impulsive.
 *
 * Accessibility:
 *  - weight and grind are real radio groups with visible <legend>s;
 *  - the add button's accessible name includes the chosen variant, so a screen
 *    reader user knows exactly what they are adding;
 *  - the live price lives in BeanBuyPanel, so changing weight is announced.
 */
export function BeanCard({ bean, index = 0 }: { bean: BeanProduct; index?: number }) {
  const reduceMotion = useReducedMotion();

  // The panel owns weight/grind/add; the card keeps its own header price for
  // the 250g default and lets the panel update it through shared helpers.
  const priceCents = variantPriceCents(bean.basePriceCents, "250g");

  return (
    <motion.article
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 340, damping: 26, mass: 0.7 }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-card border border-line bg-paper",
        "transition-[border-color,box-shadow] duration-300 hover:border-espresso/20 hover:shadow-card",
      )}
      aria-labelledby={`bean-${bean.slug}-name`}
    >
      <div className="relative">
        <Link
          to={`/shop/${bean.slug}`}
          className="block"
          aria-labelledby={`bean-${bean.slug}-name`}
        >
          <ProductImage
            src={bean.image}
            alt={bean.alt}
            width={bean.width}
            height={bean.height}
            className="aspect-[4/3] w-full"
            imgClassName="group-hover:scale-[1.05] duration-[700ms] ease-brand motion-reduce:transform-none"
            priority={index < 2}
            sizes="(max-width: 640px) 92vw, (max-width: 1060px) 46vw, 30vw"
          />
          {bean.badge ? (
            <span className="absolute top-3 left-3 rounded-full bg-paper/95 px-2.5 py-1 text-[9.5px] font-bold tracking-[0.12em] text-espresso uppercase backdrop-blur-sm">
              {bean.badge}
            </span>
          ) : null}
          <span className="absolute top-3 right-3 rounded-full bg-espresso/90 px-2.5 py-1 text-[9.5px] font-bold tracking-[0.12em] text-cream uppercase backdrop-blur-sm">
            {bean.roast}
          </span>
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 id={`bean-${bean.slug}-name`} className="text-[22px] leading-tight">
            <Link to={`/shop/${bean.slug}`} className="transition-colors hover:text-gold-ink">
              {bean.name}
            </Link>
          </h3>
          {/* The panel below owns the live price; this is the entry point
              ("from") for the default 250g bag. */}
          <p className="shrink-0 pt-1 text-right">
            <span className="block text-[10.5px] text-muted-strong">from</span>
            <span className="block text-[17px] font-semibold tabular-nums">
              {formatCents(priceCents)}
            </span>
          </p>
        </div>

        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-strong italic">
          {bean.tagline}
        </p>

        {/* Tasting notes as three quiet pills — the way a bag lists them. */}
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {bean.notes.map((note) => (
            <li
              key={note}
              className="rounded-full border border-line bg-cream px-2.5 py-1 text-[11px] font-medium text-espresso"
            >
              {note}
            </li>
          ))}
        </ul>

        {/* Spec row: the micro-typography table premium coffee sites use. */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line-soft pt-3.5">
          <div>
            <dt className="spec-label">Origin</dt>
            <dd className="mt-0.5 text-[12px] leading-snug text-espresso">{bean.origin}</dd>
          </div>
          <div>
            <dt className="spec-label">Process</dt>
            <dd className="mt-0.5 text-[12px] leading-snug text-espresso">{bean.process}</dd>
          </div>
          <div>
            <dt className="spec-label">Region</dt>
            <dd className="mt-0.5 text-[12px] leading-snug text-espresso">{bean.region}</dd>
          </div>
        </dl>

        <div className="mt-4">
          <BeanBuyPanel bean={bean} idPrefix={bean.slug} compact />
        </div>
      </div>
    </motion.article>
  );
}
