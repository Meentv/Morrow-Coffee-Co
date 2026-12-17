import { useState } from "react";

import { useCartStore } from "@/features/cart/store/cart.store";
import { toast } from "@/components/feedback/toast.store";
import { formatCents } from "@/lib/currency";
import { cn } from "@/lib/utils";
import {
  GRIND_OPTIONS,
  WEIGHT_OPTIONS,
  basketIdFor,
  pricePer100g,
  variantPriceCents,
  type BeanProduct,
  type GrindOption,
  type WeightOption,
} from "@/data/beans";

/**
 * The weight/grind/add controls for one coffee.
 *
 * Extracted from BeanCard so the shop grid and the shop detail page share one
 * implementation: the same radio groups, the same basket id rules, the same
 * live price - fix a price bug once and both surfaces are fixed.
 *
 * `idPrefix` keeps every input id unique when more than one panel is on a
 * page. `showPrice` is for placements whose surrounding layout already shows
 * the price (the grid card's header), so the number is never printed twice.
 */
export function BeanBuyPanel({
  bean,
  idPrefix,
  showPrice = true,
  compact = false,
}: {
  bean: BeanProduct;
  idPrefix: string;
  showPrice?: boolean;
  compact?: boolean;
}) {
  const addItem = useCartStore((state) => state.addItem);

  const [weight, setWeight] = useState<WeightOption>("250g");
  const [grind, setGrind] = useState<GrindOption>("Whole bean");

  const priceCents = variantPriceCents(bean.basePriceCents, weight);
  const grams = { "250g": 250, "500g": 500, "1kg": 1000 }[weight];
  const per100g = pricePer100g(priceCents, grams);

  const handleAdd = () => {
    addItem({
      id: basketIdFor(bean, weight, grind),
      name: `${bean.name} · ${weight} · ${grind}`,
      priceCents,
      image: bean.image,
    });
    toast.success(`${bean.name} (${weight}, ${grind.toLowerCase()}) added to your basket`);
  };

  return (
    <div className={cn("flex flex-col gap-3", compact ? "" : "gap-3.5")}>
      {showPrice ? (
        <p aria-live="polite" className="flex items-baseline gap-2.5">
          <span className="text-[24px] font-bold tracking-[-0.04em] tabular-nums">
            {formatCents(priceCents)}
          </span>
          <span className="text-[12px] text-muted-strong tabular-nums">
            {formatCents(per100g)}/100g
          </span>
        </p>
      ) : null}

      <fieldset>
        <legend className="mb-1.5 spec-label">Bag size</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {WEIGHT_OPTIONS.map((option) => (
            <label
              key={option}
              className={cn(
                "flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border text-[12.5px] font-semibold transition-colors",
                "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-gold/25",
                weight === option
                  ? "border-espresso bg-espresso text-cream"
                  : "border-line bg-paper text-espresso hover:border-espresso/30 hover:bg-cream",
              )}
            >
              <input
                type="radio"
                name={`weight-${idPrefix}`}
                value={option}
                checked={weight === option}
                onChange={() => setWeight(option)}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="relative">
        <label htmlFor={`grind-${idPrefix}`} className="mb-1.5 block spec-label">
          Grind
        </label>
        <select
          id={`grind-${idPrefix}`}
          value={grind}
          onChange={(event) => setGrind(event.target.value as GrindOption)}
          className="w-full cursor-pointer appearance-none rounded-lg border border-line bg-paper px-3 py-2.5 pr-9 text-[13px] text-espresso transition-colors outline-none hover:border-espresso/25 focus:border-gold-ink focus:ring-[3px] focus:ring-gold/20"
        >
          {GRIND_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="pointer-events-none absolute right-3 bottom-3 size-4 text-muted-strong"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-espresso px-4 text-[13.5px] font-semibold text-cream transition-colors hover:bg-espresso-2 focus-visible:ring-[3px] focus-visible:ring-gold/40"
        aria-label={`Add ${bean.name}, ${weight}, ${grind.toLowerCase()}, ${formatCents(priceCents)} to basket`}
      >
        Add to basket
        <span aria-hidden="true" className="text-gold-2">
          +
        </span>
      </button>
    </div>
  );
}
