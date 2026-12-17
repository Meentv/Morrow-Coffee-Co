import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { FILM, OPENING_FADE_MS } from "./media";

type Phase = "playing" | "leaving" | "closed";

/**
 * The begin screen: the MORROW title card that opens the supplied film.
 *
 * It is only the first stretch of the film — the wordmark on its near-black
 * ground, up to the point where the ritual starts. Playback stops there and the
 * screen fades into the page, where the homepage hero picks the same film up at
 * the pour. The title card is never shown twice, and there is no playback
 * control on a screen this short (click or Escape leaves it early).
 *
 * A visitor who prefers reduced motion never gets the overlay; they land
 * straight on the hero's still.
 */
export function OpeningFilm() {
  const reduceMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [phase, setPhase] = useState<Phase>(reduceMotion ? "closed" : "playing");

  useEffect(() => {
    if (phase !== "playing") return;
    const video = videoRef.current;
    if (!video) return;

    // Autoplay can still be refused (battery saver, a strict policy); the page
    // behind is fully rendered, so leaving the overlay is always safe.
    void video.play().catch(() => setPhase("leaving"));

    // End the title card exactly where the hero takes the film over.
    const onTime = () => {
      if (video.currentTime >= FILM.heroStartAt) {
        video.pause();
        setPhase("leaving");
      }
    };
    video.addEventListener("timeupdate", onTime);
    return () => video.removeEventListener("timeupdate", onTime);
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
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        preload="auto"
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
    </div>
  );
}
