import { Link } from "react-router-dom";

import { ProductImage } from "./ProductImage";
import { isSeasonalActive } from "@/data/seasonal";
import { MENU_ITEMS } from "@/data/menu";
import { PROPOSED_ITEMS } from "@/data/menuProposed";
import { formatCents } from "@/lib/currency";

/**
 * The seasonal strip — the visible half of the seasonal activation switch.
 *
 * Rendered only while `SEASONAL_DROP.active` is true. Verified seasonal
 * products show their price and join the basket normally; proposed seasonal
 * concepts stay stamped and unpriced. Turning the drop off removes this band
 * and the seasonal family from the concepts section — it never touches a
 * verified product, which stays on the menu all year.
 */
export function SeasonalBand() {
  if (!isSeasonalActive()) return null;

  const verified = MENU_ITEMS.filter((item) => item.seasonal === true);
  const proposed = PROPOSED_ITEMS.filter(
    (item) => item.family === "seasonal" && item.seasonal === true,
  );

  if (verified.length === 0 && proposed.length === 0) return null;

  return (
    <section
      aria-labelledby="seasonal-heading"
      className="mb-[clamp(34px,5vw,56px)] rounded-card-lg border border-gold/45 bg-ivory px-[clamp(20px,3vw,32px)] py-[clamp(20px,3vw,28px)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="spec-label text-gold-ink">seasonal collection</p>
          <h2 id="seasonal-heading" className="mt-1.5 text-[clamp(1.4rem,3vw,2rem)]">
            Here for a little while.
          </h2>
        </div>
        <p className="max-w-[46ch] text-[13px] leading-relaxed text-muted-strong">
          The seasonal rotation is live. What stays and what rotates next is an owner call —
          the switch lives in one place, not scattered through the menu.
        </p>
      </div>

      <ul className="mt-5 grid gap-4 min-[560px]:grid-cols-2 min-[980px]:grid-cols-3">
        {verified.map((item) => (
          <li key={item.id} className="flex">
            <Link
              to={`/menu/${item.id}`}
              className="group flex w-full gap-3.5 rounded-card border border-line bg-white p-3 transition-shadow hover:shadow-card-soft"
            >
              <ProductImage
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                className="size-16 shrink-0 rounded-tile"
                sizes="64px"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold tracking-[0.14em] text-gold-ink uppercase">
                  On the menu
                </span>
                <span className="mt-1 block truncate text-[15px] font-bold tracking-[-0.02em] group-hover:text-gold-ink">
                  {item.name}
                </span>
                <span className="mt-0.5 block text-[12.5px] text-muted-strong">
                  {formatCents(item.priceCents)}
                </span>
              </span>
            </Link>
          </li>
        ))}

        {proposed.map((item) => (
          <li key={item.id} className="flex">
            <Link
              to={`/menu/${item.id}`}
              className="group flex w-full gap-3.5 rounded-card border border-dashed border-gold/60 bg-white p-3"
            >
              <ProductImage
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                className="size-16 shrink-0 rounded-tile"
                sizes="64px"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold tracking-[0.14em] text-muted-strong uppercase">
                  Proposed
                </span>
                <span className="mt-1 block truncate text-[15px] font-bold tracking-[-0.02em] group-hover:text-gold-ink">
                  {item.name}
                </span>
                <span className="mt-0.5 block text-[12.5px] text-muted-strong">
                  Price on approval
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
