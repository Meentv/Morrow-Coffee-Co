import { Link } from "react-router-dom";

import { Seo } from "@/components/seo/Seo";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/layout/SectionHead";
import { MenuGrid } from "@/features/menu/components/MenuGrid";
import { NewsletterForm } from "@/features/contact/components/NewsletterForm";
import { Marquee } from "@/features/home/components/Marquee";
import { CinematicHero } from "@/features/cinematic/hero/CinematicHero";
import { DrinkCustomiser } from "@/features/customiser/components/DrinkCustomiser";
import { DrinkPreview } from "@/features/ritual/preview/DrinkPreview";
import { FEATURED_ITEMS, MENU_ITEMS } from "@/data/menu";
import { FEATURED_BEANS } from "@/data/beans";
import { journalLatest } from "@/data/journal";
import { BeanCard } from "@/features/shop/components/BeanCard";
import { ProductImage } from "@/features/menu/components/ProductImage";

/**
 * The MORROW homepage — seven chapters that pick the story up exactly where
 * the coffee ritual leaves it.
 *
 * Chapter order is the brief's: philosophy → menu → customiser → shop →
 * atmosphere → journal → the final ritual. The old homepage's verified
 * content (facts strip, quotes, featured grid, kitchen promo) lives on inside
 * the chapters it belongs to rather than being dropped.
 */

/* ---------- Content preserved from the original homepage ---------- */

const QUOTES = [
  {
    quote: "The kind of place where a coffee becomes a whole morning.",
    author: "Amara, weekend regular",
  },
  {
    quote: "We ordered the private coffee bar for our launch. Every detail was beautiful.",
    author: "Tobi, North Studio",
  },
  {
    quote: "The honey oat latte is quietly the best thing in the city.",
    author: "Jide, first-time guest",
  },
] as const;

const STORY_STATS = [
  { value: "07am", label: "first pour" },
  { value: "08pm", label: "last call" },
  { value: "12", label: "seats outside" },
  { value: "100%", label: "made with care" },
] as const;

const PRINCIPLES = [
  {
    title: "Roasted in small batches",
    body: "Weekly, in-house, in quantities we can stand behind — coffee with a date on it, not a shelf life.",
  },
  {
    title: "Made to order",
    body: "Nothing sits under a lamp. Your drink starts when you ask for it, and the kitchen follows the same rule.",
  },
  {
    title: "Served with warmth",
    body: "The cup, the room, the people behind the counter. Care is the ingredient you can actually taste.",
  },
] as const;

/** Drinks with a3D build — the customiser's selector list. */
const CUSTOMISER_DRINKS = MENU_ITEMS.filter(
  (item) => item.presentation && item.presentation !== "none",
);

export default function HomePage() {
  const journal = journalLatest(3);

  return (
    <>
      <Seo
        title="Good coffee, made human"
        description="Morrow Coffee Co. — warm coffee, thoughtful food, and a kitchen worth gathering around. Small-batch coffee, fresh kitchen plates, and private chef bookings."
        path="/"
      />

      {/* ---------- ACT II: the cinematic coffee hero ---------- */}
      <CinematicHero />

      {/* Everything below the hero is opaque: the film is a fixed layer and
          must never show through the editorial chapters. */}
      <div className="relative z-10 bg-paper">
        <Marquee />

        {/* ---------- Chapter 1 — the philosophy ---------- */}
        <Section
          id="philosophy"
          aria-labelledby="philosophy-heading"
          className="scroll-mt-[var(--header-h)]"
        >
          <Container>
            <div className="grid items-start gap-[clamp(34px,5vw,70px)] min-[900px]:grid-cols-[1.15fr_0.85fr]">
              <div>
                <Eyebrow>our philosophy</Eyebrow>
                <h2
                  id="philosophy-heading"
                  className="mt-4 display-tight text-[var(--text-display)]"
                >
                  Good things take
                  <br />a little more <em className="display-em">care.</em>
                </h2>
                <p className="mt-6 max-w-[52ch] text-[15.5px] leading-[1.8] text-muted-strong">
                  Coffee is simple until you decide to care about it. We roast in small batches,
                  brew every cup to order, and let the kitchen run at the pace the day deserves.
                  Nothing here is rushed — that is the whole idea, and it is why people stay for a
                  second cup.
                </p>

                <ul className="mt-9 grid gap-5 sm:grid-cols-3">
                  {PRINCIPLES.map((principle, index) => (
                    <li key={principle.title}>
                      <Reveal delayMs={index * 70}>
                        <p className="border-t border-line pt-3.5 spec-label">
                          {String(index + 1).padStart(2, "0")}
                        </p>
                        <h3 className="mt-2.5 mb-2 text-[17px] leading-tight tracking-[-0.03em]">
                          {principle.title}
                        </h3>
                        <p className="text-[13.5px] leading-[1.7] text-muted-strong">
                          {principle.body}
                        </p>
                      </Reveal>
                    </li>
                  ))}
                </ul>

                <dl className="mt-10 grid grid-cols-2 gap-y-5 border-t border-line pt-6 min-[720px]:grid-cols-4">
                  {STORY_STATS.map((stat) => (
                    <div key={stat.label}>
                      <dt className="spec-label">{stat.label}</dt>
                      <dd className="mt-1 text-[21px] font-bold tracking-[-0.04em] tabular-nums">
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <Reveal className="min-[900px]:pt-14">
                <figure className="relative m-0 overflow-hidden rounded-card shadow-card-soft">
                  <ProductImage
                    src="/images/gallery-first-pour.jpg"
                    alt="A barista pouring milk into a cup at the espresso station"
                    width={480}
                    height={640}
                    className="aspect-[3/4] w-full"
                    sizes="(max-width: 900px) 92vw, 40vw"
                  />
                  <figcaption className="absolute inset-x-3 bottom-3 rounded-tile bg-cream/92 px-4 py-3 text-[12.5px] leading-snug text-espresso backdrop-blur-sm">
                    <b className="font-semibold">First pour, every day.</b> The espresso bar opens
                    the way it always has — one cup at a time.
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </Container>
        </Section>

        {/* ---------- Chapter 2 — the menu ---------- */}
        <Section tone="cream" aria-labelledby="menu-heading">
          <Container>
            <SectionHead
              id="menu-heading"
              eyebrow="the menu"
              title={
                <>
                  Find your
                  <br />
                  <em className="display-em">moment.</em>
                </>
              }
            >
              <p>
                Coffee, cold drinks, kitchen plates and the bakery case — the everyday favourites,
                made to order and easy to find your way through.
              </p>
            </SectionHead>

            <MenuGrid items={FEATURED_ITEMS} />

            <div className="mt-[38px] flex flex-wrap items-center justify-center gap-5">
              <Link
                to="/menu"
                className="border-b border-line pb-[3px] text-[15px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
              >
                See the full menu →
              </Link>
              <Link
                to="/menu#concepts"
                className="border-b border-transparent pb-[3px] text-[13px] font-semibold text-muted-strong transition-colors hover:border-gold-ink hover:text-gold-ink"
              >
                Peek at the concepts we&rsquo;re brewing →
              </Link>
            </div>
          </Container>
        </Section>

        {/* ---------- Chapter 3 — the customiser ---------- */}
        <Section aria-labelledby="customiser-heading">
          <Container>
            <SectionHead
              id="customiser-heading"
              eyebrow="make it yours"
              title={
                <>
                  Make it
                  <br />
                  <em className="display-em">yours.</em>
                </>
              }
            >
              <p>
                Pick the drink, set the quantity, watch the cup change. What you see is what the
                menu supports today — nothing invented, nothing hidden.
              </p>
            </SectionHead>

            <DrinkCustomiser
              item={CUSTOMISER_DRINKS[0] ?? MENU_ITEMS[0]!}
              items={CUSTOMISER_DRINKS}
              className="rounded-card-lg border border-line bg-white p-[clamp(22px,4vw,48px)] shadow-card-soft"
            />
          </Container>
        </Section>

        {/* ---------- Chapter 4 — from bean to bag ---------- */}
        <Section tone="cream" aria-labelledby="beans-heading">
          <Container>
            <div className="flex flex-col justify-between gap-6 min-[860px]:flex-row min-[860px]:items-end">
              <div>
                <Eyebrow>the roastery</Eyebrow>
                <h2 id="beans-heading" className="mt-4 display-tight text-[var(--text-display)]">
                  From bean
                  <br />
                  to <em className="display-em">bag.</em>
                </h2>
              </div>
              <div className="max-w-[380px] min-[860px]:pb-2">
                <p className="text-[14.5px] leading-[1.75] text-muted-strong">
                  We roast in small batches and sell it by the bag — whole bean or ground to order,
                  in 250g, 500g and 1kg.
                </p>
                <Link
                  to="/shop"
                  className="mt-4 inline-flex items-center gap-2 border-b border-espresso pb-1 text-[14px] font-semibold transition-colors hover:border-gold-ink hover:text-gold-ink"
                >
                  Shop all six coffees
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-5 min-[760px]:grid-cols-2">
              {FEATURED_BEANS.map((bean, index) => (
                <li key={bean.slug} className="flex">
                  <Reveal className="flex w-full" delayMs={index * 70}>
                    <BeanCard bean={bean} index={index} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </Section>

        {/* ---------- Chapter 5 — the atmosphere ---------- */}
        <Section aria-labelledby="atmosphere-heading">
          <Container>
            <SectionHead
              id="atmosphere-heading"
              eyebrow="the room"
              title={
                <>
                  There&rsquo;s more to
                  <br />a good <em className="display-em">cup.</em>
                </>
              }
            >
              <p>
                A sunlit room, a pastry counter, and a kitchen that runs all day — come for the
                coffee, stay because the chair is comfortable.
              </p>
            </SectionHead>

            <div className="grid gap-4 min-[760px]:grid-cols-[1.4fr_1fr]">
              <Reveal>
                <figure className="relative m-0 h-full min-h-[340px] overflow-hidden rounded-card">
                  <ProductImage
                    src="/images/open-kitchen-evening.jpg"
                    alt="Sunlit Morrow Coffee Co. room with brass pendant lights, plants and a full pastry counter"
                    width={1000}
                    height={750}
                    className="absolute inset-0 h-full w-full"
                    sizes="(max-width: 760px) 92vw, 55vw"
                  />
                  <figcaption className="absolute inset-x-3 bottom-3 rounded-tile bg-cream/92 px-4 py-3 text-[12.5px] text-espresso backdrop-blur-sm">
                    <b className="font-semibold">The room.</b> Open daily, 7am — 8pm.
                  </figcaption>
                </figure>
              </Reveal>

              <div className="grid gap-4">
                <Reveal delayMs={70}>
                  <figure className="relative m-0 overflow-hidden rounded-card">
                    <ProductImage
                      src="/images/gallery-the-pass.jpg"
                      alt="The service counter with the pastry case and heat lamps"
                      width={480}
                      height={640}
                      className="aspect-[16/10] w-full"
                      sizes="(max-width: 760px) 92vw, 36vw"
                    />
                    <figcaption className="absolute inset-x-3 bottom-3 rounded-tile bg-cream/92 px-4 py-3 text-[12.5px] text-espresso backdrop-blur-sm">
                      <b className="font-semibold">The pass.</b> Pastry case, heat lamps, second
                      helpings.
                    </figcaption>
                  </figure>
                </Reveal>

                <Reveal delayMs={140}>
                  <article className="flex h-full flex-col rounded-card bg-espresso p-[clamp(22px,3vw,30px)] text-cream">
                    <Eyebrow tone="gold">the Morrow kitchen</Eyebrow>
                    <h3 className="mt-3 mb-2.5 text-[clamp(22px,2.4vw,28px)] text-white">
                      Order a chef for your table.
                    </h3>
                    <p className="flex-1 text-[13.5px] leading-[1.7] text-cream/70">
                      A private coffee bar, a chef-led breakfast, or a full evening menu — brought
                      to your office, home or event.
                    </p>
                    <Button to="/kitchen" variant="gold" trailing="↗" className="mt-5 self-start">
                      Explore kitchen services
                    </Button>
                  </article>
                </Reveal>
              </div>
            </div>

            {/* ---------- Kind words (preserved) ---------- */}
            <div className="mt-[clamp(48px,7vw,88px)]">
              <Eyebrow>kind words</Eyebrow>
              <ul className="mt-6 grid gap-5 min-[900px]:grid-cols-3">
                {QUOTES.map((entry, index) => (
                  <li key={entry.author}>
                    <Reveal delayMs={index * 70}>
                      <figure className="m-0 h-full rounded-card border border-line bg-white px-[26px] py-[27px] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-card-soft">
                        <span aria-hidden="true" className="text-[13px] tracking-[3px] text-gold">
                          ★★★★★
                        </span>
                        <blockquote className="mt-3.5 mb-[18px] text-[17px] leading-[1.5] font-semibold tracking-[-0.03em]">
                          &ldquo;{entry.quote}&rdquo;
                        </blockquote>
                        <figcaption className="text-[12.5px] text-muted-strong">
                          — {entry.author}
                        </figcaption>
                      </figure>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>

        {/* ---------- Chapter 6 — the journal ---------- */}
        <Section tone="cream" aria-labelledby="journal-heading">
          <Container>
            <SectionHead
              id="journal-heading"
              eyebrow="the journal"
              title={
                <>
                  Notes from
                  <br />
                  the <em className="display-em">counter.</em>
                </>
              }
            >
              <p>
                Brewing guides, ingredient explainers and the occasional defence of taking your
                time. Written by us, read at your own pace.
              </p>
            </SectionHead>

            <ul className="grid gap-5 min-[760px]:grid-cols-3">
              {journal.map((entry, index) => (
                <li key={entry.slug} className="flex">
                  <Reveal className="flex w-full" delayMs={index * 70}>
                    <JournalCard
                      slug={entry.slug}
                      section={entry.section}
                      title={entry.title}
                      dek={entry.dek}
                      readMinutes={entry.readMinutes}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex justify-center">
              <Link
                to="/journal"
                className="border-b border-line pb-[3px] text-[15px] font-semibold text-espresso transition-colors hover:border-gold-ink hover:text-gold-ink"
              >
                Read the journal →
              </Link>
            </div>
          </Container>
        </Section>

        {/* ---------- Chapter 7 — the final ritual ---------- */}
        <section
          aria-labelledby="final-heading"
          className="relative isolate overflow-hidden bg-espresso-deep py-[clamp(72px,10vw,132px)] text-cream"
        >
          <Container className="grid items-center gap-[clamp(36px,6vw,80px)] min-[900px]:grid-cols-[1.05fr_0.95fr]">
            <div>
              <Eyebrow tone="gold">until next time</Eyebrow>
              <h2
                id="final-heading"
                className="mt-4 text-[clamp(2.6rem,6vw,5rem)] display-tight text-white"
              >
                Until the
                <br />
                next <em className="font-display text-gold italic">cup.</em>
              </h2>
              <p className="mt-5 max-w-[44ch] text-[15.5px] leading-[1.75] text-cream/72">
                The same cup, every time — the one from the ritual, waiting at the end of the page.
                Come find it in the room, or take the coffee home in a bag.
              </p>

              <div className="mt-8 grid max-w-[520px] gap-6 rounded-card-lg border border-cream/14 bg-cream/5 p-[clamp(22px,3vw,30px)]">
                <div>
                  <p className="text-[15px] font-semibold text-cream">The Morrow letter.</p>
                  <p className="mt-1 text-[13px] text-cream/65">
                    New lots, tasting notes and kitchen dates — roughly once a month, never more.
                  </p>
                </div>
                <NewsletterForm />
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/menu" size="lg" variant="onDark" trailing="→">
                  Explore the menu
                </Button>
                <Button to="/shop" size="lg" variant="secondary">
                  Shop the coffee
                </Button>
              </div>
            </div>

            {/* The cup, brought back — same asset as the hero and the menu. */}
            <Reveal>
              <DrinkPreview
                presentation="latte"
                fallback={{
                  src: "/images/honey-oat-latte.jpg",
                  alt: "Honey oat latte with swirled latte art in a cream ceramic cup",
                  width: 768,
                  height: 576,
                }}
                className="aspect-square w-full rounded-card-lg min-[900px]:aspect-[4/3.6]"
              />
            </Reveal>
          </Container>
        </section>
      </div>
    </>
  );
}

function JournalCard({
  slug,
  section,
  title,
  dek,
  readMinutes,
}: {
  slug: string;
  section: string;
  title: string;
  dek: string;
  readMinutes: number;
}) {
  return (
    <Link
      to={`/journal/${slug}`}
      className="group flex h-full flex-col rounded-card border border-line bg-white p-[clamp(20px,2.5vw,28px)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-card-soft"
    >
      <p className="spec-label">{section}</p>
      <h3 className="mt-3 mb-2.5 text-[21px] leading-tight tracking-[-0.035em] group-hover:text-gold-ink">
        {title}
      </h3>
      <p className="flex-1 text-[13.5px] leading-[1.7] text-muted-strong">{dek}</p>
      <p className="mt-5 text-[12px] font-semibold text-muted-strong">
        {readMinutes} min read <span aria-hidden="true">·</span> Read →
      </p>
    </Link>
  );
}
