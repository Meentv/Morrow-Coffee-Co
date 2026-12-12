import { useMemo, useState } from "react";

import { ProductImage } from "@/features/menu/components/ProductImage";
import { DrinkPreview } from "@/features/ritual/preview/DrinkPreview";
import { useCartStore } from "@/features/cart/store/cart.store";
import { toast } from "@/components/feedback/toast.store";
import { formatCents } from "@/lib/currency";
import { CART_LIMITS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/features/menu/types";
import {
  configureToPurchasable,
  defaultSelections,
  isValidConfiguration,
  totalPriceCents,
  unitPriceCents,
} from "../configuration";

/**
 * "MAKE IT YOURS" — the drink customiser.
 *
 * What it exposes is exactly what the menu supports: the drink itself, the
 * quantity, and any option group the product actually declares (none do yet —
 * see configuration.ts for why). When the owner approves size/milk options
 * with prices, they appear here as real radio groups with real deltas and
 * nothing else changes.
 *
 * The cup beside it is the live3D build of the selected drink; the product
 * photograph sits underneath as the permanent base layer.
 */
export function DrinkCustomiser({
  item,
  items,
  className,
  eagerPreview = false,
}: {
  item: MenuItem;
  /** Optional selector — the homepage passes the full drink list. */
  items?: readonly MenuItem[];
  className?: string;
  eagerPreview?: boolean;
}) {
  const [selectedId, setSelectedId] = useState(item.id);

  const drinks = useMemo(
    () =>
      (items ?? []).filter(
        (candidate) => candidate.presentation && candidate.presentation !== "none",
      ),
    [items],
  );

  const active =
    drinks.length > 0 ? (drinks.find((drink) => drink.id === selectedId) ?? drinks[0]!) : item;

  return (
    <div
      className={cn(
        "grid items-start gap-[clamp(26px,4vw,56px)] min-[900px]:grid-cols-2",
        className,
      )}
    >
      <CustomiserCup item={active} eager={eagerPreview} />

      <div>
        {drinks.length > 1 ? (
          <fieldset className="mb-6">
            <legend className="mb-2.5 spec-label">Choose your drink</legend>
            <div className="flex flex-wrap gap-2">
              {drinks.map((drink) => (
                <button
                  key={drink.id}
                  type="button"
                  aria-pressed={drink.id === active.id}
                  onClick={() => setSelectedId(drink.id)}
                  className={cn(
                    "min-h-[38px] rounded-full border px-4 text-[13px] font-semibold transition-colors",
                    drink.id === active.id
                      ? "border-espresso bg-espresso text-cream"
                      : "border-line bg-white text-espresso hover:border-gold",
                  )}
                >
                  {drink.name}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {/* Keyed by product: switching drinks remounts the form, so quantity
            and option state reset with no setState-in-effect anywhere. */}
        <CustomiserForm key={active.id} item={active} />
      </div>
    </div>
  );
}

function CustomiserCup({ item, eager }: { item: MenuItem; eager: boolean }) {
  // Narrowed to a real3D build (or null) in one place, so both the preview
  // and the caption below it depend on the same value.
  const presentation = item.presentation && item.presentation !== "none" ? item.presentation : null;
  return (
    <div className="relative">
      {presentation ? (
        <DrinkPreview
          presentation={presentation}
          fallback={{ src: item.image, alt: item.alt, width: item.width, height: item.height }}
          className="aspect-square w-full rounded-card min-[900px]:aspect-[4/3.4]"
          eager={eager}
        />
      ) : (
        <ProductImage
          src={item.image}
          alt={item.alt}
          width={item.width}
          height={item.height}
          className="aspect-[4/3] w-full rounded-card"
          priority={eager}
        />
      )}
      <p className="mt-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted-strong uppercase">
        <span aria-hidden="true" className="block size-1.5 rounded-full bg-gold" />
        {presentation ? "Live cup · updates with your choice" : "Made to order"}
      </p>
    </div>
  );
}

function CustomiserForm({ item }: { item: MenuItem }) {
  const addItem = useCartStore((state) => state.addItem);
  const [selections, setSelections] = useState(() => defaultSelections(item));
  const [quantity, setQuantity] = useState(1);

  const valid = isValidConfiguration(item, selections);
  const unit = unitPriceCents(item, selections);
  const total = totalPriceCents(item, selections, quantity);
  const options = item.options ?? [];

  const handleAdd = () => {
    const purchasable = configureToPurchasable(item, { selections, quantity });
    if (!purchasable) {
      toast.info("Choose the options for this drink first.");
      return;
    }
    addItem(purchasable, quantity);
    toast.success(`${purchasable.name} added to your basket`);
  };

  return (
    <>
      <p className="spec-label">{item.category === "cold" ? "cold drink" : "made to order"}</p>
      <h3 className="mt-2 text-[clamp(1.6rem,3vw,2.1rem)]">{item.name}</h3>
      {item.tagline ? (
        <p className="mt-1.5 font-display text-[15.5px] text-muted-strong italic">{item.tagline}</p>
      ) : null}
      <p className="mt-3.5 max-w-[46ch] text-[14px] leading-[1.75] text-muted-strong">
        {item.description}
      </p>

      {/* Approved option groups render here. None exist today — the honest
          note explains the absence instead of faking controls. */}
      {options.length > 0 ? (
        <div className="mt-5 flex flex-col gap-4">
          {options.map((group) => (
            <fieldset key={group.id}>
              <legend className="mb-2 spec-label">{group.label}</legend>
              <div className="flex flex-wrap gap-2">
                {group.choices.map((choice) => (
                  <label
                    key={choice.id}
                    className={cn(
                      "flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-[13px] font-semibold transition-colors",
                      "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-gold/25",
                      selections[group.id] === choice.id
                        ? "border-espresso bg-espresso text-cream"
                        : "border-line bg-white text-espresso hover:border-espresso/30",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${item.id}-${group.id}`}
                      value={choice.id}
                      checked={selections[group.id] === choice.id}
                      onChange={() =>
                        setSelections((previous) => ({ ...previous, [group.id]: choice.id }))
                      }
                      className="sr-only"
                    />
                    {choice.label}
                    {choice.priceDeltaCents !== 0 ? (
                      <span className="text-[11.5px] font-medium opacity-75">
                        {choice.priceDeltaCents > 0 ? "+" : "−"}
                        {formatCents(Math.abs(choice.priceDeltaCents))}
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      ) : (
        <p className="mt-5 max-w-[46ch] rounded-tile border border-dashed border-line bg-cream-2/50 px-4 py-3.5 text-[12.5px] leading-relaxed text-muted-strong">
          Served exactly as it&rsquo;s listed. Size, milk and extra-shot options aren&rsquo;t
          confirmed on the menu yet — when they are, they&rsquo;ll appear right here.
        </p>
      )}

      {/* ---------- quantity + price ---------- */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="mb-2 spec-label">Quantity</p>
          <QuantityStepper value={quantity} onChange={setQuantity} name={item.name} />
        </div>
        <div className="text-right">
          <p className="mb-1 spec-label">Total</p>
          <p aria-live="polite" className="text-[26px] font-bold tracking-[-0.04em] tabular-nums">
            {formatCents(total)}
            {quantity > 1 ? (
              <span className="ml-2 text-[12px] font-medium text-muted-strong">
                {quantity} × {formatCents(unit)}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={!valid}
        aria-label={`Add ${item.name} to basket, ${formatCents(total)}`}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-espresso px-7 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-espresso disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        Add to basket
        <span aria-hidden="true">→</span>
      </button>
    </>
  );
}

function QuantityStepper({
  value,
  onChange,
  name,
}: {
  value: number;
  onChange: (value: number) => void;
  name: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-full border border-line bg-white px-2 py-1.5">
      <button
        type="button"
        aria-label={`Decrease quantity of ${name}`}
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="grid size-8 place-items-center rounded-full text-[17px] leading-none text-espresso transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"
      >
        <span aria-hidden="true">−</span>
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-[15px] font-bold tabular-nums">
        <span className="sr-only">{name} quantity: </span>
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${name}`}
        onClick={() => onChange(Math.min(CART_LIMITS.maxQuantityPerLine, value + 1))}
        disabled={value >= CART_LIMITS.maxQuantityPerLine}
        className="grid size-8 place-items-center rounded-full text-[17px] leading-none text-espresso transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-35"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
