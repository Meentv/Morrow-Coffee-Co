import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { FILM, OPENING_FADE_MS } from "./media";

type Phase = "playing" | "leaving" | "closed";

export function OpeningFilm() {
  const reduceMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [phase, setPhase] = useState<Phase>(reduceMotion ? "closed" : "playing");

  useEffect(() => {
    if (phase !== "playing") return;
    const video = videoRef.current;
    if (!video) return;

    void video.play().catch(() => setPhase("leaving"));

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
