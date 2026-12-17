import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ProductImage } from "@/features/menu/components/ProductImage";

/**
 * The homepage hero.
 *
 * The words, and the frame the opening film stops on — the finished latte. The
 * film itself plays only in the opening overlay; the hero is that last still,
 * so there is no second video on the page and nothing to press.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-heading" className="border-b border-line bg-paper">
      <Container className="grid items-center gap-[clamp(28px,5vw,64px)] py-[clamp(32px,5vw,64px)] min-[900px]:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.24em] text-gold-ink uppercase">
            <span aria-hidden="true" className="block h-px w-9 bg-gold" />
            Morrow · coffee &amp; kitchen
          </p>

          <h1 id="hero-heading" className="mt-5 text-[clamp(2.5rem,6vw,4.6rem)] display-tight">
            Some moments are made to be <em className="display-em">savoured.</em>
          </h1>

          <p className="mt-5 max-w-[44ch] text-[clamp(14.5px,1.5vw,17px)] leading-[1.7] text-muted-strong">
            Small-batch coffee, a kitchen that runs all day, and a room worth staying in. Everything
            is made to order — nothing sits under a lamp.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/menu" size="lg" variant="primary" trailing="→">
              Explore the menu
            </Button>
            <a
              href="#philosophy"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-6 text-[15px] font-semibold text-espresso transition-colors hover:border-gold hover:bg-cream-2"
            >
              Our story
            </a>
          </div>

          <p className="mt-8 text-[12.5px] text-muted-strong">
            Open daily, 7am — 8pm · 12 seats outside · coffee roasted here
          </p>
        </div>

        <ProductImage
          src="/media/film-poster.jpg"
          alt="The finished latte in a white cup — the last frame of the Morrow film"
          width={854}
          height={480}
          priority
          className="aspect-[16/9] w-full rounded-card-lg shadow-card-soft"
          sizes="(max-width: 900px) 92vw, 46vw"
        />
      </Container>
    </section>
  );
}
