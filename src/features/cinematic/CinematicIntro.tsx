import { useEffect, useRef } from "react";
import type { RefObject } from "react";

import { cn } from "@/lib/utils";
import { SKIP_RING_CIRCUMFERENCE, SKIP_RING_RADIUS } from "./media";
import type { CinematicPhase } from "./useCinematicSequence";

const WORDMARK = "MORROW";

/**
 * The entrance overlay: brand card → honest loading state → the film → the
 * homepage. The film itself is not in here; it is the layer behind this
 * overlay, which is why there is only ever one video element.
 *
 * Everything that could hold a visitor hostage has an exit: Skip is visible
 * from the first frame, Escape does the same, the loading screen gives up after
 * twelve seconds, and a refused autoplay becomes a play button rather than a
 * dead screen.
 */
export function CinematicIntro({
  phase,
  closing,
  paused,
  staticBrand,
  ringRef,
  timeRef,
  onSkip,
  onToggle,
  onPlay,
}: {
  phase: CinematicPhase;
  closing: boolean;
  paused: boolean;
  staticBrand: boolean;
  ringRef: RefObject<SVGCircleElement | null>;
  timeRef: RefObject<HTMLSpanElement | null>;
  onSkip: () => void;
  onToggle: () => void;
  onPlay: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  const showBrand = phase === "brand" || phase === "loading";
  const showRitual = phase === "ritual";
  const showBlocked = phase === "blocked";

  /* ---------- scroll lock while the entrance owns the screen ---------- */
  useEffect(() => {
    if (closing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [closing]);

  /* ---------- focus, Escape, and a clean hand-off back to the page ---------- */
  useEffect(() => {
    const root = rootRef.current;
    root?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onSkip();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (root && document.activeElement && root.contains(document.activeElement)) {
        document.getElementById("main-content")?.focus();
      }
    };
  }, [onSkip]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="The Morrow coffee ritual"
      data-testid="morrow-intro"
      tabIndex={-1}
      className={cn(
        "fixed inset-0 z-[200] overflow-hidden text-cream transition-opacity duration-700 outline-none",
        closing ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      {/* The black void behind the brand card; it lifts as the film begins. */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-espresso-deep transition-opacity duration-700",
          showBrand ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Cinematic vignette over the film. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_32%,rgba(10,8,6,0.5)_100%)] transition-opacity duration-700",
          showRitual || showBlocked ? "opacity-100" : "opacity-0",
        )}
      />

      <p className="sr-only">
        Cinematic introduction. Press Escape or use Skip intro to go to the homepage.
      </p>

      {/* ---------- STAGE 1 + 2: brand introduction, then loading ----------
          Unmounted the instant the film takes over: the black ground is still
          opaque at that moment, so the DOM wordmark leaves on black and the
          film's own wordmark fades in — no double exposure. */}
      {showBrand ? (
        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          <div className={cn("max-w-[640px]", staticBrand && "cinematic-static")}>
            <p
              aria-label={WORDMARK}
              className="cinematic-wordmark font-display text-[clamp(3.4rem,14vw,9rem)] font-medium tracking-[0.08em] whitespace-nowrap text-cream"
            >
              {WORDMARK.split("").map((letter, index) => (
                <span
                  key={`${letter}-${index}`}
                  aria-hidden="true"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </p>
            <p className="cinematic-editorial mx-auto mt-6 max-w-[34ch] text-[clamp(11px,2.4vw,13px)] font-semibold tracking-[0.34em] text-oat/85 uppercase">
              A moment before everything begins.
            </p>

            {phase === "loading" ? (
              <div className="mx-auto mt-9 w-[min(260px,70vw)]">
                <p className="text-[10.5px] font-semibold tracking-[0.26em] text-cream/65 uppercase">
                  Preparing the ritual
                </p>
                <div aria-hidden="true" className="mt-3 h-px overflow-hidden bg-cream/15">
                  <span className="cinematic-loading block h-px w-1/3 bg-gold" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* ---------- STAGE 3: the film's own elapsed time ---------- */}
      <div
        aria-hidden={!showRitual}
        className={cn(
          "absolute inset-x-0 bottom-0 transition-opacity duration-500",
          showRitual ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="flex items-end justify-between gap-4 px-[clamp(16px,4vw,40px)] pb-[max(18px,env(safe-area-inset-bottom))]">
          <div>
            <p className="text-[10px] font-bold tracking-[0.26em] text-gold uppercase">
              The ritual
            </p>
            <p className="mt-1.5 text-[11.5px] font-medium tracking-[0.08em] text-cream/65">
              <span ref={timeRef}>0:00 / --:--</span>
            </p>
          </div>
          <span aria-hidden="true" className="mb-2 block h-px flex-1 bg-cream/12" />
        </div>
      </div>

      {/* ---------- STAGE 4: autoplay refused ---------- */}
      <div
        aria-hidden={!showBlocked}
        className={cn(
          "absolute inset-0 z-10 grid place-items-center px-6 transition-opacity duration-500",
          showBlocked ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="w-full max-w-[420px] rounded-card-lg border border-cream/15 bg-espresso-deep/88 p-[clamp(22px,5vw,34px)] text-center shadow-card backdrop-blur-md">
          <p className="font-display text-[clamp(1.5rem,4vw,2rem)] text-cream">
            The film is waiting.
          </p>
          <p className="mt-2.5 text-[13.5px] leading-[1.7] text-cream/70">
            Your browser paused autoplay. Press play to watch the ritual, or continue straight to
            the site.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-cream px-5 text-[13px] font-bold tracking-[0.06em] text-espresso transition-colors hover:bg-gold"
            >
              Play the ritual
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-cream/30 px-5 text-[13px] font-semibold text-cream transition-colors hover:border-cream/70"
            >
              Continue to the site
            </button>
          </div>
        </div>
      </div>

      {/* ---------- controls: Skip from frame one; pause once playing ---------- */}
      <div className="absolute right-[max(16px,env(safe-area-inset-right))] bottom-[max(18px,env(safe-area-inset-bottom))] z-20 flex items-center gap-3">
        {showRitual ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={paused ? "Play the coffee film" : "Pause the coffee film"}
            className="grid size-12 place-items-center rounded-full border border-cream/25 bg-espresso-deep/55 text-cream backdrop-blur-md transition-colors hover:border-cream/70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
              {paused ? (
                <path d="M8 5.5v13l10.5-6.5z" />
              ) : (
                <>
                  <rect x="7" y="5" width="3.4" height="14" rx="1" />
                  <rect x="13.6" y="5" width="3.4" height="14" rx="1" />
                </>
              )}
            </svg>
          </button>
        ) : null}

        <button
          type="button"
          onClick={onSkip}
          aria-label="Skip cinematic introduction and go to homepage"
          title="Skip intro"
          className="group relative grid size-16 place-items-center rounded-full border border-cream/25 bg-espresso-deep/55 text-cream backdrop-blur-md transition-colors hover:border-cream/70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold"
        >
          <svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute inset-0 size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="32"
              cy="32"
              r={SKIP_RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="2"
            />
            <circle
              ref={ringRef}
              cx="32"
              cy="32"
              r={SKIP_RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={SKIP_RING_CIRCUMFERENCE}
              strokeDashoffset={SKIP_RING_CIRCUMFERENCE}
              className="text-gold"
            />
          </svg>
          <span className="text-[9.5px] font-bold tracking-[0.18em] uppercase">Skip</span>
        </button>
      </div>
    </div>
  );
}
