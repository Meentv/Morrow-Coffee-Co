import { Link, Navigate, useParams } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { ProductImage } from "@/features/menu/components/ProductImage";
import { MenuCard } from "@/features/menu/components/MenuCard";
import { DrinkCustomiser } from "@/features/customiser/components/DrinkCustomiser";
import { FavouriteButton } from "@/features/favourites/components/FavouriteButton";
import { MENU_ITEMS, getMenuItemById } from "@/data/menu";
import { getProposedById } from "@/data/menuProposed";
import { formatCents } from "@/lib/currency";
import {
  CATEGORY_LABELS,
  PROPOSED_FAMILY_LABELS,
  isProposed,
  isVerified,
} from "@/features/menu/types";

/**
 * `/menu/:itemId` — one product, one truth.
 *
 * Verified items get the full order path: the customiser, a real price, a
 * real add-to-basket. Proposed concepts get the concept sheet: flavour,
 * ingredients, preparation, the honest banner — and no price, no cart, no
 * pretending. Unknown ids redirect to the menu rather than rendering a
 * half-empty page.
 */
export default function MenuItemDetailPage() {
  const { itemId } = useParams();
  const entry = itemId ? (getMenuItemById(itemId) ?? getProposedById(itemId)) : undefined;

  if (!entry) return <Navigate to="/menu" replace />;

  if (isProposed(entry)) {
    return <ConceptDetail item={entry} />;
  }

  if (!isVerified(entry)) return <Navigate to="/menu" replace />;

  return <VerifiedDetail item={entry} />;
}

/* ------------------------------------------------------------------ */
/* Verified — orderable                                               */
/* ------------------------------------------------------------------ */

function VerifiedDetail({ item }: { item: NonNullable<ReturnType<typeof getMenuItemById>> }) {
  const related = MENU_ITEMS.filter(
    (candidate) => candidate.category === item.category && candidate.id !== item.id,
  ).slice(0, 3);

  return (
    <>
      <Seo
        title={item.name}
        description={`${item.description} ${item.tagline ?? ""}`.trim()}
        path={`/menu/${item.id}`}
      />

      <Section className="pt-[clamp(40px,6vw,72px)]">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-7">
            <Link
              to="/menu"
              className="border-b border-line pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
            >
              ← Back to the menu
            </Link>
          </nav>

          <div className="grid items-start gap-[clamp(28px,5vw,64px)] min-[900px]:grid-cols-[0.9fr_1.1fr]">
            <div>
              <Eyebrow>{CATEGORY_LABELS[item.category]}</Eyebrow>
              <div className="mt-3 flex items-start justify-between gap-3">
                <h1 className="display-tight text-[clamp(2.1rem,5vw,3.4rem)]">{item.name}</h1>
                <FavouriteButton id={item.id} name={item.name} />
              </div>

              {item.tagline ? (
                <p className="mt-2 font-display text-[clamp(1.05rem,2vw,1.3rem)] text-muted-strong italic">
                  {item.tagline}
                </p>
              ) : null}

              <p className="mt-5 max-w-[52ch] text-[15px] leading-[1.8] text-muted-strong">
                {item.description}
              </p>

              <p className="mt-6 text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-[-0.04em] tabular-nums">
                {formatCents(item.priceCents)}
              </p>

              {item.badge ? (
                <p className="mt-4 inline-block rounded-full border border-line bg-cream-2 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] text-espresso uppercase">
                  {item.badge}
                </p>
              ) : null}

              {/* Honest about what we do NOT publish: no invented allergens. */}
              <p className="mt-7 rounded-card border border-dashed border-line bg-cream-2/60 px-4 py-3.5 text-[12.5px] leading-relaxed text-muted-strong">
                Allergen and dietary information isn&rsquo;t published on the site yet — ask at
                the counter or{" "}
                <Link to="/contact" className="border-b border-line font-semibold text-espresso">
                  send a note
                </Link>{" "}
                before you order, and we&rsquo;ll tell you exactly what&rsquo;s in it.
              </p>
            </div>

            <Reveal>
              <DrinkCustomiser
                item={item}
                className="rounded-card-lg border border-line bg-white p-[clamp(20px,3.5vw,40px)] shadow-card-soft"
              />
            </Reveal>
          </div>

          {related.length > 0 ? (
            <div className="mt-[clamp(52px,8vw,96px)]">
              <h2 className="mb-6 text-[clamp(1.4rem,3vw,2rem)]">
                More from {CATEGORY_LABELS[item.category].toLowerCase()}
              </h2>
              <ul className="grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[960px]:grid-cols-3">
                {related.map((candidate, index) => (
                  <li key={candidate.id} className="flex">
                    <Reveal className="flex w-full" delayMs={index * 70}>
                      <MenuCard item={candidate} layout="grid" index={index} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Container>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Proposed — concept sheet                                           */
/* ------------------------------------------------------------------ */

function ConceptDetail({ item }: { item: NonNullable<ReturnType<typeof getProposedById>> }) {
  return (
    <>
      <Seo
        title={`${item.name} — concept`}
        description={`${item.name} is a proposed Morrow drink. ${item.tagline} Not yet on the menu.`}
        path={`/menu/${item.id}`}
      />

      <Section className="pt-[clamp(40px,6vw,72px)]">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-7">
            <Link
              to="/menu#concepts"
              className="border-b border-line pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
            >
              ← Back to the concepts
            </Link>
          </nav>

          <div className="grid items-start gap-[clamp(28px,5vw,64px)] min-[900px]:grid-cols-[0.95fr_1.05fr]">
            <Reveal>
              <ProductImage
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                className="aspect-[4/3] w-full rounded-card-lg"
                priority
                sizes="(max-width: 900px) 92vw, 44vw"
              />
            </Reveal>

            <div>
              <div className="rounded-card border border-dashed border-gold/70 bg-ivory px-5 py-4">
                <p className="spec-label text-gold-ink">proposed · not on the menu</p>
                <p className="mt-2 text-[13px] leading-[1.7] text-muted-strong">
                  This drink doesn&rsquo;t exist yet. It can&rsquo;t be ordered, priced or
                  promised — it becomes real only if Morrow approves the recipe and the price.
                </p>
              </div>

              <p className="mt-6 text-[10px] font-bold tracking-[0.16em] text-gold-ink uppercase">
                {PROPOSED_FAMILY_LABELS[item.family]}
              </p>
              <h1 className="mt-2 display-tight text-[clamp(2.1rem,5vw,3.4rem)]">{item.name}</h1>
              <p className="mt-2 font-display text-[clamp(1.05rem,2vw,1.3rem)] text-muted-strong italic">
                {item.tagline}
              </p>
              <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.8] text-muted-strong">
                {item.description}
              </p>

              <dl className="mt-7 grid gap-5 min-[560px]:grid-cols-2">
                <div className="rounded-card border border-line bg-white p-4">
                  <dt className="spec-label">flavour</dt>
                  <dd className="mt-2 text-[13.5px] leading-[1.7] text-muted-strong">
                    {item.flavour}
                  </dd>
                </div>
                <div className="rounded-card border border-line bg-white p-4">
                  <dt className="spec-label">build</dt>
                  <dd className="mt-2 text-[13.5px] leading-[1.7] text-muted-strong">
                    {item.ingredients.join(" · ")}
                  </dd>
                </div>
                <div className="rounded-card border border-line bg-white p-4">
                  <dt className="spec-label">preparation</dt>
                  <dd className="mt-2 text-[13.5px] leading-[1.7] text-muted-strong">
                    {item.preparation}
                  </dd>
                </div>
                <div className="rounded-card border border-line bg-white p-4">
                  <dt className="spec-label">visual direction</dt>
                  <dd className="mt-2 text-[13.5px] leading-[1.7] text-muted-strong">
                    {item.visual}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 rounded-card bg-cream-2/70 p-4">
                <p className="spec-label">if it were approved</p>
                <p className="mt-2 text-[13.5px] leading-[1.7] text-muted-strong">
                  {item.customisation.join(" · ")}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <span className="text-[13px] font-semibold text-muted-strong">
                  Price on approval — not for sale
                </span>
                <Link
                  to="/contact"
                  className="border-b border-line pb-px text-[14px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  Tell us you&rsquo;d try it →
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
