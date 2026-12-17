import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroFilm } from "@/features/film/HeroFilm";

/**
 * The homepage hero.
 *
 * The words, and the film of the cup being made. The clip is a 0.5 MB muted
 * encode that plays once and rests on the finished latte; its poster is that
 * same frame, so the hero is painted immediately and stays a photograph for
 * anyone who prefers reduced motion.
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

        <HeroFilm className="aspect-[16/10] w-full" />
      </Container>
    </section>
  );
}
