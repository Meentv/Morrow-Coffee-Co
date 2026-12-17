import type { RefObject } from "react";

import { cn } from "@/lib/utils";
import { CINEMATIC_MEDIA } from "./media";
import type { CinematicVideoHandlers } from "./useCinematicSequence";

export type CinematicLayerMode = "intro" | "hero" | "hidden";

/**
 * The film itself — one element for the whole experience.
 *
 * It sits behind the app shell (z-0) so the intro can reveal it, and it stays
 * exactly where it is when the ritual ends: the final frame becomes the hero.
 * That is why the intro and the hero never mount two competing videos.
 *
 * On phones the film is a full-width cinema block at the top rather than a
 * 9:16 crop of a 16:9 frame — the supplied master has no portrait version, and
 * a 9:16 crop cuts the baked-in MORROW wordmark. The block keeps the wordmark,
 * the cup and the pour intact; the copy sits beneath it on the same espresso
 * ground the block fades into.
 *
 * The poster is always underneath the video: a skipped or failed film shows
 * the finished cup, never a black rectangle or a broken frame.
 */
export function CinematicVideoLayer({
  videoRef,
  mode,
  motionAllowed,
  ready,
  error,
  handlers,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  mode: CinematicLayerMode;
  motionAllowed: boolean;
  ready: boolean;
  error: boolean;
  handlers: CinematicVideoHandlers;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 bg-espresso-deep transition-opacity duration-700",
        mode === "hidden" ? "opacity-0" : "opacity-100",
      )}
    >
      <div className="relative h-[var(--cinematic-video-h)] w-full overflow-hidden min-[900px]:absolute min-[900px]:inset-0 min-[900px]:h-auto">
        <picture>
          <source srcSet={CINEMATIC_MEDIA.posterWebp} type="image/webp" />
          <img
            src={CINEMATIC_MEDIA.posterJpg}
            alt=""
            width={CINEMATIC_MEDIA.width}
            height={CINEMATIC_MEDIA.height}
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>

        {motionAllowed ? (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            poster={CINEMATIC_MEDIA.posterJpg}
            disablePictureInPicture
            tabIndex={-1}
            onCanPlay={handlers.onCanPlay}
            onLoadedMetadata={handlers.onLoadedMetadata}
            onTimeUpdate={handlers.onTimeUpdate}
            onEnded={handlers.onEnded}
            onError={handlers.onError}
            onPlay={handlers.onPlay}
            onPause={handlers.onPause}
            className={cn(
              "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500",
              ready && !error ? "opacity-100" : "opacity-0",
            )}
          >
            <source src={CINEMATIC_MEDIA.webm} type="video/webm" />
            <source src={CINEMATIC_MEDIA.mp4} type="video/mp4" />
          </video>
        ) : null}

        {/* The block dissolves into the espresso ground below it. */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-espresso-deep to-transparent min-[900px]:h-40" />
      </div>
    </div>
  );
}
