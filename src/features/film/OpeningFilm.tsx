import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { FILM, OPENING_FADE_MS, OPENING_HOLD_MS, OPENING_SESSION_KEY } from "./media";

type Phase = "playing" | "leaving" | "closed";

function hasSeenOpening(): boolean {
  try {
    return sessionStorage.getItem(OPENING_SESSION_KEY) === "1";
  } catch {
    // Private-mode browsers can refuse storage; showing it again is harmless.
    return false;
  }
}

function rememberOpening(): void {
  try {
    sessionStorage.setItem(OPENING_SESSION_KEY, "1");
  } catch {
    // Ignored for the same reason as above.
  }
}

/**
 * The opening screen: the film's own wordmark card, once per session.
 *
 * Deliberately nothing like the old entrance. It is not a dialog, it does not
 * wait for the film to buffer, it has no loading state, progress ring, pause
 * control or focus trap. The poster is the wordmark, so the first paint is
 * already the brand; the clip plays over it on black for under three seconds
 * and the screen fades into the page — or a click, a tap or Escape ends it at
 * once. A visitor who prefers reduced motion never sees it at all.
 *
 * It runs at the app shell but only on a full entry to `/`, so deep links and
 * client-side navigation are untouched.
 */
export function OpeningFilm() {
  const { pathname } = useLocation();
  const reduceMotion = usePrefersReducedMotion();

  const [phase, setPhase] = useState<Phase>(() =>
    pathname === "/" && !reduceMotion && !hasSeenOpening() ? "playing" : "closed",
  );

  // Hold, then leave. Escape (or the Skip control) leaves early.
  useEffect(() => {
    if (phase !== "playing") return;
    rememberOpening();

    const timer = window.setTimeout(() => setPhase("leaving"), OPENING_HOLD_MS);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhase("leaving");
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [phase]);

  // Keep the fading screen mounted until its opacity transition has finished.
  useEffect(() => {
    if (phase !== "leaving") return;
    const timer = window.setTimeout(() => setPhase("closed"), OPENING_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "closed") return null;

  return (
    <div
      data-testid="opening-film"
      role="presentation"
      onClick={() => setPhase("leaving")}
      className={cn(
        // Matched to the film's own near-black so the letterboxed edges of the
        // 16:9 frame are invisible on a phone as well as a wide window.
        "fixed inset-0 z-[300] cursor-pointer bg-[#0e0d0d] transition-opacity duration-700 ease-out",
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      {/* The film's black is the screen's black, so `object-contain` reads as
          full-bleed on a wide window and as a cinema band on a phone — without
          ever cropping the baked-in wordmark. */}
      <picture>
        <source srcSet={FILM.opening.posterWebp} type="image/webp" />
        <img
          src={FILM.opening.posterJpg}
          alt=""
          width={FILM.opening.width}
          height={FILM.opening.height}
          fetchPriority="high"
          decoding="sync"
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </picture>

      {!reduceMotion ? (
        <video
          autoPlay
          muted
          playsInline
          preload="auto"
          poster={FILM.opening.posterJpg}
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          className="absolute inset-0 h-full w-full object-contain"
        >
          <source src={FILM.opening.webm} type="video/webm" />
          <source src={FILM.opening.mp4} type="video/mp4" />
        </video>
      ) : null}

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setPhase("leaving");
        }}
        className="absolute right-5 bottom-5 rounded-full border border-cream/30 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-cream/75 uppercase transition-colors hover:border-cream/60 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
      >
        Skip
      </button>
    </div>
  );
}
