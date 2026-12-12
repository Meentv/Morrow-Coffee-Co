import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/features/menu/components/ProductImage";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { RITUAL_STAGES, AUTO_PLAY_END, clamp01 } from "../timeline";
import { onRitualProgress, ritualProgress, useIntroStatus, useRitualStageIndex } from "../stores";
import { qualityProfile, shouldSkipHeavyMedia, supportsWebGL } from "../useWebGL";

/**
 * ACT II — the photorealistic coffee hero.
 *
 * Hybrid interaction, exactly as the brief specifies:
 *
 *  1. after the entrance, the sequence begins on its own — the cup is
 *     established and the water starts to pour;
 *  2. "SCROLL TO CREATE YOUR MOMENT" appears and the visitor takes over;
 *  3. scrolling forward advances the ritual, scrolling backward reverses it
 *     (every visual is a pure function of one scalar, so reverse is exact);
 *  4. a stage rail and a progress bar show where you are;
 *  5. the finished cup settles into the final composition and the headline
 *     and calls to action arrive;
 *  6. then the sticky section ends and normal scrolling resumes — the ritual
 *     owns ~4.6 screens and not one pixel more.
 *
 * The autoplay floor never fights the scroll: effective progress is
 * `max(autoPlay, scroll)`, so a visitor who scrolls early simply takes over,
 * and one who scrolls back can reverse down to the end of the autoplay beat.
 *
 * Fallbacks (all honest, none disguised): reduced-motion, missing WebGL, or
 * data-saver/2G visitors get a still, fully-composed photographic hero with
 * the same copy — no canvas, no scrub, no claim of being the real-time thing.
 */

const RitualScene = lazy(() => import("../three/RitualScene"));

const HEADLINE_REVEAL_AT = 0.945;
const CUE_HIDE_AT = 0.3;
const AUTO_PLAY_MS = 3400;

export function RitualHero() {
  const reduceMotion = usePrefersReducedMotion();
  const introStatus = useIntroStatus();

  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const fullExperience = useMemo(() => {
    if (reduceMotion) return false;
    return supportsWebGL() && !shouldSkipHeavyMedia();
  }, [reduceMotion]);

  const quality = useMemo(() => qualityProfile(), []);

  const [headlineVisible, setHeadlineVisible] = useState(!fullExperience);
  const [cueVisible, setCueVisible] = useState(false);
  const [canvasRunning, setCanvasRunning] = useState(true);

  const lastProgressRef = useRef(0);
  const scrollRef = useRef(0);
  const autoValueRef = useRef(0);
  const autoDoneRef = useRef(!fullExperience);

  const applyProgress = useCallback((value: number) => {
    const next = clamp01(value);
    if (next === lastProgressRef.current) return;
    lastProgressRef.current = next;
    ritualProgress.set(next);
    setHeadlineVisible(next >= HEADLINE_REVEAL_AT);
    // The cue only ever appears once autoplay has handed over; after that it
    // tracks scroll (visible at the top, gone once the visitor is moving).
    if (autoDoneRef.current) setCueVisible(next < CUE_HIDE_AT);
  }, []);

  /* ---------- scroll binding ---------- */
  useEffect(() => {
    if (!fullExperience) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = section.offsetHeight - window.innerHeight;
      const scrolled = travel > 0 ? clamp01(-rect.top / travel) : 1;
      scrollRef.current = scrolled;
      applyProgress(Math.max(autoValueRef.current, scrolled));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [fullExperience, applyProgress]);

  /* ---------- autoplay beat, started once the entrance is done ---------- */
  useEffect(() => {
    if (!fullExperience || introStatus !== "done" || autoDoneRef.current) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / AUTO_PLAY_MS);
      // Ease-out: quick start, gentle arrival at the hand-off point.
      const eased = 1 - Math.pow(1 - t, 3);
      autoValueRef.current = AUTO_PLAY_END * eased;
      applyProgress(Math.max(autoValueRef.current, scrollRef.current));

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        autoDoneRef.current = true;
        setCueVisible(scrollRef.current < CUE_HIDE_AT);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [fullExperience, introStatus, applyProgress]);

  /* ---------- progress bar: DOM write, never a re-render ---------- */
  useEffect(() => {
    if (!fullExperience) return;
    return onRitualProgress((progress) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    });
  }, [fullExperience]);

  /* ---------- pause the renderer offscreen or in a hidden tab ---------- */
  useEffect(() => {
    if (!fullExperience) return;
    const node = stickyRef.current;
    let inView = true;

    const observer =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            setCanvasRunning(inView && !document.hidden);
          })
        : null;
    observer?.observe(node ?? document.body);

    const onVisibility = () => setCanvasRunning(inView && !document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fullExperience]);

  const skipToReveal = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: section.offsetTop + travel, behavior: "smooth" });
  }, []);

  if (!fullExperience) {
    return <StillHero />;
  }

  return (
    <section
      ref={sectionRef}
      aria-label="The Morrow coffee ritual"
      className="relative h-[520svh] bg-espresso-deep min-[900px]:h-[460svh]"
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* --- the scene (lazy chunk; espresso ground while it loads) --- */}
        <div aria-hidden="true" className="absolute inset-0">
          <Suspense fallback={null}>
            <RitualScene quality={quality} frameloop={canvasRunning ? "always" : "never"} />
          </Suspense>
        </div>

        {/* Legibility scrim: heavier at the edges where type lives. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(23,17,14,0.78)_0%,rgba(23,17,14,0.32)_42%,rgba(23,17,14,0.1)_66%,rgba(23,17,14,0.44)_100%)] max-[899px]:bg-[linear-gradient(to_top,rgba(23,17,14,0.88)_0%,rgba(23,17,14,0.34)_46%,rgba(23,17,14,0.24)_70%,rgba(23,17,14,0.5)_100%)]"
        />

        <StageRail />
        <HeroCopy visible={headlineVisible} />
        <ScrollCue visible={cueVisible} />
        <SkipControl onSkip={skipToReveal} />
        <StageAnnouncement />

        {/* Progress: the whole ritual, one hairline. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-cream/12">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-gold"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}

/** Cue shown once autoplay hands over to scroll. */
function ScrollCue({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "absolute inset-x-0 bottom-11 flex justify-center transition-opacity duration-500",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <span className="flex items-center gap-3 rounded-full border border-cream/25 bg-espresso-deep/55 px-5 py-2.5 text-[10.5px] font-bold tracking-[0.22em] text-cream/90 uppercase backdrop-blur-sm">
        <span className="relative block h-6 w-px overflow-hidden bg-cream/25">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 block h-2.5 animate-[hero-cue_2s_ease-in-out_infinite] bg-gold"
          />
        </span>
        Scroll to create your moment
      </span>
    </div>
  );
}

/** The eight-stage rail — a quiet map of the sequence, right edge, desktop. */
function StageRail() {
  const activeIndex = useRitualStageIndex();

  return (
    <>
      <ol
        aria-hidden="true"
        className="absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col items-end gap-3 min-[900px]:flex"
      >
        {RITUAL_STAGES.map((stage, index) => (
          <li key={stage.id} className="flex items-center gap-3">
            <span
              className={cn(
                "text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors duration-300",
                index === activeIndex
                  ? "text-cream"
                  : index < activeIndex
                    ? "text-cream/45"
                    : "text-cream/20",
              )}
            >
              {stage.label}
            </span>
            <span
              className={cn(
                "block h-px transition-all duration-300",
                index === activeIndex
                  ? "w-8 bg-gold"
                  : index < activeIndex
                    ? "w-5 bg-gold/55"
                    : "w-3.5 bg-cream/25",
              )}
            />
          </li>
        ))}
      </ol>

      {/* Phones: the same map as eight dots, above the progress hairline. */}
      <ol
        aria-hidden="true"
        className="absolute bottom-9 left-1/2 flex -translate-x-1/2 gap-2 min-[900px]:hidden"
      >
        {RITUAL_STAGES.map((stage, index) => (
          <li
            key={stage.id}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              index === activeIndex
                ? "w-6 bg-gold"
                : index < activeIndex
                  ? "w-3 bg-gold/55"
                  : "w-3 bg-cream/25",
            )}
          />
        ))}
      </ol>
    </>
  );
}

/** Screen-reader announcement of the current stage — the rail itself is visual. */
function StageAnnouncement() {
  const activeIndex = useRitualStageIndex();
  const stage = RITUAL_STAGES[activeIndex];
  return (
    <p aria-live="polite" className="sr-only">
      {stage ? stage.caption : ""}
    </p>
  );
}

function HeroCopy({ visible }: { visible: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 px-[clamp(20px,5vw,64px)] pb-[clamp(72px,10vh,120px)] transition-[opacity,transform,visibility] duration-700 ease-brand min-[900px]:top-1/2 min-[900px]:bottom-auto min-[900px]:-translate-y-1/2",
        visible ? "visible translate-y-0 opacity-100" : "invisible translate-y-8 opacity-0",
      )}
      aria-hidden={!visible}
    >
      <div className="max-w-[640px]">
        <p className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.24em] text-gold uppercase">
          <span aria-hidden="true" className="block h-px w-9 bg-gold" />
          Morrow · the ritual
        </p>

        <h1 className="mt-5 text-[clamp(2.6rem,6.6vw,5.6rem)] display-tight text-cream">
          Some moments are made to be <em className="font-display text-gold italic">savored.</em>
        </h1>

        <p className="mt-5 max-w-[44ch] text-[clamp(14.5px,1.5vw,17px)] leading-[1.65] text-cream/78">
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
      </div>
    </div>
  );
}

function SkipControl({ onSkip }: { onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className="absolute top-[calc(var(--header-h)+14px)] right-4 z-10 inline-flex min-h-10 items-center gap-2 rounded-full border border-cream/25 bg-espresso-deep/45 px-4 text-[11px] font-bold tracking-[0.16em] text-cream/85 uppercase backdrop-blur-sm transition-colors hover:border-cream/70 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold sm:right-6"
    >
      Skip the ritual
      <span aria-hidden="true">→</span>
    </button>
  );
}

/**
 * The complete hero for visitors who don't get the real-time ritual —
 * reduced motion, no WebGL, or a data-saver connection. Same story, same
 * headline, same calls to action; a still photograph instead of the canvas.
 */
function StillHero() {
  return (
    <section
      aria-label="The Morrow coffee ritual"
      className="relative isolate flex min-h-[min(92svh,880px)] items-end overflow-hidden bg-espresso-deep"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <ProductImage
          src="/images/coffee-hero.jpg"
          alt="A finished latte in a cream ceramic cup, photographed in warm morning light"
          width={768}
          height={883}
          priority
          className="h-full w-full"
          imgClassName="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(23,17,14,0.94)_0%,rgba(23,17,14,0.55)_46%,rgba(23,17,14,0.35)_72%,rgba(23,17,14,0.55)_100%)]" />
      </div>

      <div className="w-full px-[clamp(20px,5vw,64px)] pt-32 pb-[clamp(56px,8vh,96px)]">
        <div className="max-w-[640px]">
          <p className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.24em] text-gold uppercase">
            <span aria-hidden="true" className="block h-px w-9 bg-gold" />
            Morrow · the ritual
          </p>
          <h1 className="mt-5 text-[clamp(2.6rem,6.6vw,5.6rem)] display-tight text-cream">
            Some moments are made to be <em className="font-display text-gold italic">savored.</em>
          </h1>
          <p className="mt-5 max-w-[44ch] text-[clamp(14.5px,1.5vw,17px)] leading-[1.65] text-cream/78">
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
        </div>
      </div>
    </section>
  );
}
