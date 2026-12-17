import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useIntroStatus } from "../intro.store";

/**
 * The homepage hero, built around the film's final held frame.
 *
 * Desktop: the film is full-bleed behind the copy, with a directional scrim so
 * the cream type stays readable over the bright cup. Phones: the film is a
 * full-width cinema block at the top (the supplied master has no portrait
 * cut), and the copy sits beneath it on the same espresso ground.
 *
 * The words are real HTML, never baked into the film. The copy is in the DOM
 * from the first paint (so search engines and screen readers see it) and fades
 * in when the entrance releases the page — no layout shift, no blank frame.
 */
export function CinematicHero() {
  const introDone = useIntroStatus() === "done";

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-var(--header-h))] flex-col"
    >
      {/* Desktop scrim: dark where the type lives, open where the cup is. */}
      <div aria-hidden="true" className="absolute inset-0 hidden min-[900px]:block">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,8,6,0.92)_0%,rgba(10,8,6,0.68)_34%,rgba(10,8,6,0.2)_68%,rgba(10,8,6,0.45)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-espresso-deep/85 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-espresso-deep/55 to-transparent" />
      </div>

      {/* Phones: the film block lives in the fixed layer behind this spacer. */}
      <div
        aria-hidden="true"
        className="relative h-[calc(var(--cinematic-video-h)-var(--header-h))] shrink-0 min-[900px]:hidden"
      >
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-espresso-deep to-transparent" />
      </div>

      <div className="relative flex flex-1 flex-col justify-center bg-espresso-deep px-[clamp(20px,5vw,64px)] pt-10 pb-14 min-[900px]:bg-transparent min-[900px]:pt-16 min-[900px]:pb-24">
        <div
          className={cn(
            "max-w-[680px] transition-[opacity,transform] duration-700 ease-brand",
            introDone ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
          )}
        >
          <p className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.24em] text-gold uppercase">
            <span aria-hidden="true" className="block h-px w-9 bg-gold" />
            Morrow · the ritual
          </p>

          <h1
            id="hero-heading"
            className="mt-5 text-[clamp(2.6rem,6.6vw,5.6rem)] display-tight text-cream"
          >
            Some moments are made to be <em className="font-display text-gold italic">savoured.</em>
          </h1>

          <p className="mt-5 max-w-[44ch] text-[clamp(14.5px,1.5vw,17px)] leading-[1.65] text-cream/80">
            Crafted with intention. Served with warmth. Welcome to MORROW.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/menu" size="lg" variant="onDark" trailing="→">
              Explore the menu
            </Button>
            <a
              href="#philosophy"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-cream/35 px-6 text-[15px] font-semibold text-cream transition-colors hover:border-cream/80 hover:bg-cream/8"
            >
              Our story
            </a>
          </div>

          <div className="mt-10 flex items-center gap-3 text-[10.5px] font-semibold tracking-[0.16em] text-cream/55 uppercase">
            <span
              aria-hidden="true"
              className="relative block h-9 w-px overflow-hidden bg-cream/25"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 block h-3 animate-[hero-cue_2.2s_ease-in-out_infinite] bg-gold"
              />
            </span>
            Scroll to explore
          </div>
        </div>
      </div>
    </section>
  );
}
