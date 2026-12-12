import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { INTRO_DURATION_MS, INTRO_FADE_AT } from "../introTimeline";
import { dismissIntro, introProgress, useIntroStatus } from "../stores";
import { qualityProfile, shouldSkipHeavyMedia, supportsWebGL } from "../useWebGL";

/**
 * ACT I — the MORROW entrance.
 *
 * Plays on every full page load (any route), exactly as requested, and never
 * takes the visitor hostage:
 *
 *  - "Skip intro" and "Enter Morrow" are both visible from the first frame;
 *  - Escape does the same;
 *  - prefers-reduced-motion gets a still title card — same words, no motion;
 *  - no WebGL (or data-saver/2G) gets the same still card rather than a
 *    broken canvas;
 *  - while it plays, the page behind is inert and scroll-locked; both are
 *    released on exit.
 *
 * Nothing is persisted that would suppress the entrance on a later visit —
 * the brief is explicit that the opening must keep playing.
 */

const IntroScene = lazy(() => import("../three/IntroScene"));

const WORDMARK = "MORROW";

export function RitualIntro() {
  const status = useIntroStatus();
  const reduceMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const washRef = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);

  const webgl = useMemo(() => supportsWebGL() && !shouldSkipHeavyMedia(), []);
  const animated = webgl && !reduceMotion;
  const quality = useMemo(() => qualityProfile(), []);

  const exit = useCallback(() => {
    setClosing(true);
    // The canvas fade is what makes the hand-off to the hero feel like one
    // continuous shot; the still card just leaves.
    window.setTimeout(() => dismissIntro(), animated ? 420 : 0);
  }, [animated]);

  /* --- the timeline: drives progress, the warm wash, and the auto-exit --- */
  useEffect(() => {
    if (status !== "playing" || !animated) return;

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / INTRO_DURATION_MS);
      introProgress.set(progress);

      if (washRef.current) {
        // Warm wash: the light inside the cup taking over the frame.
        const wash = Math.max(0, Math.min(1, (progress - 0.8) / 0.13));
        washRef.current.style.opacity = String(wash * wash);
      }

      if (progress >= INTRO_FADE_AT) {
        setClosing(true);
        window.setTimeout(() => dismissIntro(), 420);
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, animated]);

  /* --- still-card fallback: auto-leave after a beat, no motion --- */
  useEffect(() => {
    if (status !== "playing" || animated) return;
    const timer = window.setTimeout(() => dismissIntro(), 3400);
    return () => window.clearTimeout(timer);
  }, [status, animated]);

  /* --- modal behaviour: scroll lock, focus, Escape --- */
  useEffect(() => {
    if (status !== "playing") return;

    const root = rootRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    enterRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissIntro();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      // If focus is still inside the dialog when it leaves, hand it to the
      // page rather than dropping it on the floor.
      if (root && document.activeElement && root.contains(document.activeElement)) {
        document.getElementById("main-content")?.focus();
      }
    };
  }, [status]);

  if (status === "done") return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Morrow introduction"
      data-testid="morrow-intro"
      className={`fixed inset-0 z-[200] overflow-hidden bg-espresso-deep text-cream transition-opacity duration-500 ${
        closing ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* ---3D layer (lazy; absent for still cards) --- */}
      {animated && !closing ? (
        <div aria-hidden="true" className="absolute inset-0">
          <Suspense fallback={null}>
            <IntroScene quality={quality} />
          </Suspense>
        </div>
      ) : null}

      {/* Warm wash — the light taking the frame before the hand-off. */}
      <div
        ref={washRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(circle at 50% 58%, rgba(246,240,231,0.98) 0%, rgba(232,168,107,0.92) 34%, rgba(23,17,14,0) 72%)",
        }}
      />

      {/* --- wordmark + editorial line --- */}
      <div className="absolute inset-0 grid place-items-center px-6 text-center">
        <div className={`intro-copy${animated ? "" : " intro-static"}`}>
          <p
            aria-label={WORDMARK}
            className="intro-wordmark font-display text-[clamp(3.4rem,14vw,9rem)] font-medium tracking-[0.08em] text-cream"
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
          <p className="intro-editorial mx-auto mt-6 max-w-[34ch] text-[clamp(11px,2.4vw,13px)] font-semibold tracking-[0.34em] text-oat/85 uppercase">
            A moment before everything begins.
          </p>
        </div>
      </div>

      {/* --- controls: both visible from frame one --- */}
      <button
        type="button"
        onClick={exit}
        className="absolute top-4 right-4 z-10 min-h-11 rounded-full border border-cream/30 px-4 text-[12px] font-semibold tracking-[0.14em] text-cream/85 uppercase transition-colors hover:border-cream/70 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold sm:top-6 sm:right-6"
      >
        Skip intro
      </button>

      <div className="absolute inset-x-0 bottom-[max(28px,env(safe-area-inset-bottom))] z-10 flex justify-center px-6">
        <button
          ref={enterRef}
          type="button"
          onClick={exit}
          className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-cream px-7 text-[13px] font-bold tracking-[0.16em] text-espresso uppercase transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold"
        >
          Enter Morrow
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
