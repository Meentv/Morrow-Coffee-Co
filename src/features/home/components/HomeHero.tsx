import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FILM } from "@/features/film/media";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/**
 * The homepage hero - the whole first screen.
 *
 * The supplied film fills the screen behind the words. It opens on the MORROW
 * title card, so playback starts where the ritual does: the headline is the
 * title card here, not a second wordmark over the first. The film plays once
 * and stops on its final frame (the finished latte), so the hero settles into a
 * still instead of looping forever.
 *
 * A visitor who prefers reduced motion gets that final frame as a photograph
 * and no video at all.
 */
export function HomeHero() {
  const reduceMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (reduceMotion) return;
    const video = videoRef.current;
    if (!video) return;

    const start = () => {
      video.currentTime = FILM.heroStartAt;
      // Autoplay can still be refused (battery saver, a strict policy). The
      // poster underneath is the film's last frame, so the hero is never empty.
      void video.play().catch(() => {});
    };

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) start();
    else video.addEventListener("loadedmetadata", start, { once: true });

    return () => video.removeEventListener("loadedmetadata", start);
  }, [reduceMotion]);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-var(--header-h))] items-end overflow-hidden border-b border-line bg-cream-2"
    >
      {reduceMotion ? (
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
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
      ) : (
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          poster={FILM.posterJpg}
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={FILM.webm} type="video/webm" />
          <source src={FILM.mp4} type="video/mp4" />
        </video>
      )}

      {/* Cream rising from the words, so the type stays readable over the pour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(250,246,240,0.98)_0%,rgba(250,246,240,0.92)_32%,rgba(250,246,240,0.45)_58%,rgba(250,246,240,0.05)_88%)]"
      />

      <Container className="relative z-10 pt-[clamp(96px,22vw,200px)] pb-[clamp(32px,6vw,64px)]">
        <div className="max-w-[660px]">
          <p className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.24em] text-gold-ink uppercase">
            <span aria-hidden="true" className="block h-px w-9 bg-gold" />
            Morrow · coffee &amp; kitchen
          </p>

          <h1 id="hero-heading" className="mt-5 text-[clamp(2.5rem,6vw,4.6rem)] display-tight">
            Some moments are made to be <em className="display-em">savoured.</em>
          </h1>

          <p className="mt-5 max-w-[44ch] text-[clamp(14.5px,1.5vw,17px)] leading-[1.7] text-espresso/75">
            Small-batch coffee, a kitchen that runs all day, and a room worth staying in. Everything
            is made to order. Nothing sits under a lamp.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/menu" size="lg" variant="primary" trailing="→">
              Explore the menu
            </Button>
            <a
              href="#philosophy"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-espresso/25 bg-cream/70 px-6 text-[15px] font-semibold text-espresso backdrop-blur-sm transition-colors hover:border-gold hover:bg-cream"
            >
              Our story
            </a>
          </div>

          <p className="mt-8 text-[12.5px] text-espresso/65">
            Open daily, 7am to 8pm · 12 seats outside · coffee roasted here
          </p>
        </div>
      </Container>
    </section>
  );
}
