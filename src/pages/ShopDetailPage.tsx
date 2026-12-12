import { Link, Navigate, useParams } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Container, Section } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProductImage } from "@/features/menu/components/ProductImage";
import { BeanBuyPanel } from "@/features/shop/components/BeanBuyPanel";
import { BeanCard } from "@/features/shop/components/BeanCard";
import { Reveal } from "@/components/ui/Reveal";
import { BEANS, getBeanBySlug } from "@/data/beans";
import { formatCents } from "@/lib/currency";

/**
 * `/shop/:slug` — one coffee, whole story.
 *
 * The grid card already carries the full spec, so this page earns its length
 * with the parts a bag page actually needs: the story behind the roast, the
 * tasting notes at size, the brew guidance we can honestly give (only what the
 * data supports), and the same buy panel the card uses — one implementation,
 * two placements.
 */
export default function ShopDetailPage() {
  const { slug } = useParams();
  const bean = slug ? getBeanBySlug(slug) : undefined;

  if (!bean) return <Navigate to="/shop" replace />;

  const others = BEANS.filter((candidate) => candidate.slug !== bean.slug).slice(0, 3);

  return (
    <>
      <Seo
        title={`${bean.name} — coffee`}
        description={`${bean.tagline} ${bean.notes.join(", ")}. Roasted ${bean.roast.toLowerCase()}, ${bean.origin}.`}
        path={`/shop/${bean.slug}`}
      />

      <Section className="pt-[clamp(40px,6vw,72px)]">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-7">
            <Link
              to="/shop"
              className="border-b border-line pb-px text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
            >
              ← Back to the shop
            </Link>
          </nav>

          <div className="grid items-start gap-[clamp(28px,5vw,64px)] min-[900px]:grid-cols-[1fr_0.9fr]">
            <div>
              <div className="relative overflow-hidden rounded-card-lg">
                <ProductImage
                  src={bean.image}
                  alt={bean.alt}
                  width={bean.width}
                  height={bean.height}
                  className="aspect-[4/3] w-full"
                  priority
                  sizes="(max-width: 900px) 92vw, 50vw"
                />
                <span className="absolute top-3 left-3 rounded-full bg-espresso/90 px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-cream uppercase">
                  {bean.roast} roast
                </span>
                {bean.badge ? (
                  <span className="absolute top-3 right-3 rounded-full bg-paper/95 px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-espresso uppercase">
                    {bean.badge}
                  </span>
                ) : null}
              </div>

              <ul className="mt-5 flex flex-wrap gap-2">
                {bean.notes.map((note) => (
                  <li
                    key={note}
                    className="rounded-full border border-line bg-cream px-3.5 py-1.5 text-[12px] font-medium text-espresso"
                  >
                    {note}
                  </li>
                ))}
              </ul>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 min-[560px]:grid-cols-4">
                <div>
                  <dt className="spec-label">Origin</dt>
                  <dd className="mt-1 text-[13.5px] leading-snug">{bean.origin}</dd>
                </div>
                <div>
                  <dt className="spec-label">Process</dt>
                  <dd className="mt-1 text-[13.5px] leading-snug">{bean.process}</dd>
                </div>
                <div>
                  <dt className="spec-label">Region</dt>
                  <dd className="mt-1 text-[13.5px] leading-snug">{bean.region}</dd>
                </div>
                <div>
                  <dt className="spec-label">Base price</dt>
                  <dd className="mt-1 text-[13.5px] leading-snug tabular-nums">
                    {formatCents(bean.basePriceCents)} / 250g
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <Eyebrow>the coffee</Eyebrow>
              <h1 className="mt-3 text-[clamp(2.1rem,5vw,3.4rem)] display-tight">{bean.name}</h1>
              <p className="mt-2 font-display text-[clamp(1.05rem,2vw,1.3rem)] text-muted-strong italic">
                {bean.tagline}
              </p>

              {/* The story is the honest version: what this coffee is, never a
                  fictional farm biography. */}
              <p className="mt-5 text-[15px] leading-[1.8] text-muted-strong">
                {bean.name} is a {bean.roast.toLowerCase()}-roasted coffee from {bean.origin},
                processed by {bean.process.toLowerCase()} and roasted in small batches here at
                Morrow. We sell it exactly as we serve it: whole bean or ground to order, in 250g,
                500g and 1kg bags.
              </p>

              <div className="mt-7 rounded-card-lg border border-line bg-white p-[clamp(20px,3vw,28px)] shadow-card-soft">
                <p className="spec-label">take it home</p>
                <div className="mt-4">
                  <BeanBuyPanel bean={bean} idPrefix={`detail-${bean.slug}`} />
                </div>
                <p className="mt-4 text-[12.5px] leading-relaxed text-muted-strong">
                  Ground to order and bagged the same day it ships. Prices update with the bag size
                  you pick — no surprises at checkout.
                </p>
              </div>
            </div>
          </div>

          {others.length > 0 ? (
            <div className="mt-[clamp(52px,8vw,96px)]">
              <h2 className="mb-6 text-[clamp(1.4rem,3vw,2rem)]">Other coffees</h2>
              <ul className="grid grid-cols-1 gap-5 min-[640px]:grid-cols-2 min-[960px]:grid-cols-3">
                {others.map((candidate, index) => (
                  <li key={candidate.slug} className="flex">
                    <Reveal className="flex w-full" delayMs={index * 70}>
                      <BeanCard bean={candidate} index={index} />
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
