import { useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { FILM } from "./media";

/**
 * The homepage hero's film: the pour, the stir and the finished latte.
 *
 * It is one short clip (15 s, ~0.5 MB, no audio) that plays once, muted and
 * inline, then rests on its final frame — a photograph of the finished cup.
 * Nothing loops, so there is no decode running after it has finished and no
 * jump back to an empty cup.
 *
 * The poster sits underneath the video at all times: before the clip can play,
 * on a refused autoplay and for a visitor who prefers reduced motion, the hero
 * is that same still. Because the clip runs longer than five seconds, WCAG
 * 2.2.2 applies — hence the small pause control, which doubles as replay once
 * the film has ended.
 */
export function HeroFilm({ className }: { className?: string }) {
  const reduceMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-card-lg bg-espresso shadow-card-soft",
        className,
      )}
    >
      <picture>
        <source srcSet={FILM.hero.posterWebp} type="image/webp" />
        <img
          src={FILM.hero.posterJpg}
          alt="Milk poured into a dark coffee, finishing a latte in a white cup"
          width={FILM.hero.width}
          height={FILM.hero.height}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>

      {!reduceMotion ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          poster={FILM.hero.posterJpg}
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={FILM.hero.webm} type="video/webm" />
          <source src={FILM.hero.mp4} type="video/mp4" />
        </video>
      ) : null}

      {!reduceMotion ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause the film" : "Play the film"}
          className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-espresso/55 text-cream backdrop-blur-sm transition-colors hover:bg-espresso/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
              <rect x="7" y="5" width="3.5" height="14" rx="1" />
              <rect x="13.5" y="5" width="3.5" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
              <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
            </svg>
          )}
        </button>
      ) : null}
    </div>
  );
}
