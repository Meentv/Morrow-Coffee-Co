import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { FILM, OPENING_FADE_MS } from "./media";

type Phase = "playing" | "leaving" | "closed";

/**
 * The opening screen: the supplied film, played in full.
 *
 * It runs on every full page entry, on any route — the site opens with its
 * film, and the last frame it stops on is the homepage hero. There is no
 * second video anywhere on the site and no play control: the film plays once,
 * muted and inline, and its `ended` event fades the screen into the page.
 *
 * Skip and Escape end it early (the film is longer than five seconds, so there
 * has to be a way out). A visitor who prefers reduced motion never gets the
 * overlay — the hero's still is the same final frame.
 */
export function OpeningFilm() {
  const reduceMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [phase, setPhase] = useState<Phase>(reduceMotion ? "closed" : "playing");

  // Autoplay can still be refused (battery saver, a strict policy). The poster
  // is the film's last frame, so leaving the overlay is always a safe landing.
  useEffect(() => {
    if (phase !== "playing") return;
    const video = videoRef.current;
    if (!video) return;
    const started = video.play();
    if (started) started.catch(() => setPhase("leaving"));
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhase("leaving");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
        // The film's own near-black, so the letterboxed edges on a phone are
        // invisible against the screen.
        "fixed inset-0 z-[300] cursor-pointer bg-[#0e0d0d] transition-opacity duration-700 ease-out",
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      <picture>
        <source srcSet={FILM.posterWebp} type="image/webp" />
        <img
          src={FILM.posterJpg}
          alt=""
          width={FILM.width}
          height={FILM.height}
          fetchPriority="high"
          decoding="sync"
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain min-[900px]:object-cover"
        />
      </picture>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        preload="auto"
        poster={FILM.posterJpg}
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        onEnded={() => setPhase("leaving")}
        onError={() => setPhase("leaving")}
        className="absolute inset-0 h-full w-full object-contain min-[900px]:object-cover"
      >
        <source src={FILM.webm} type="video/webm" />
        <source src={FILM.mp4} type="video/mp4" />
      </video>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          videoRef.current?.pause();
          setPhase("leaving");
        }}
        className="absolute right-5 bottom-5 rounded-full border border-cream/30 px-4 py-2 text-[11px] font-semibold tracking-[0.18em] text-cream/75 uppercase transition-colors hover:border-cream/60 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
      >
        Skip
      </button>
    </div>
  );
}
