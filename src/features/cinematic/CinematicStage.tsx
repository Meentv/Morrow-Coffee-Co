import { useState } from "react";
import { useLocation } from "react-router-dom";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { shouldSkipHeavyMedia } from "@/lib/media";
import { CinematicIntro } from "./CinematicIntro";
import { CinematicVideoLayer } from "./CinematicVideoLayer";
import { useCinematicSequence } from "./useCinematicSequence";

/**
 * Mounts the film and the entrance at the app shell, so the ritual opens every
 * full entry to the site — including a deep link — exactly as the original
 * design direction asked.
 *
 * After the entrance, the film stays as the homepage's hero background and
 * steps out of the way everywhere else. It is one element for the whole
 * experience: no second video is ever downloaded or played.
 */
export function CinematicStage() {
  const reduceMotion = usePrefersReducedMotion();
  // Read once: a connection that changes mid-scroll must not yank the film.
  const [networkOk] = useState(() => !shouldSkipHeavyMedia());
  const motionAllowed = !reduceMotion && networkOk;
  const location = useLocation();
  const sequence = useCinematicSequence(motionAllowed);

  const mode =
    sequence.phase === "done" ? (location.pathname === "/" ? "hero" : "hidden") : "intro";

  return (
    <>
      <CinematicVideoLayer
        videoRef={sequence.videoRef}
        mode={mode}
        motionAllowed={motionAllowed}
        ready={sequence.ready}
        error={sequence.error}
        handlers={sequence.handlers}
      />

      {sequence.phase !== "done" ? (
        <CinematicIntro
          phase={sequence.phase}
          closing={sequence.closing}
          paused={sequence.paused}
          staticBrand={reduceMotion}
          ringRef={sequence.ringRef}
          timeRef={sequence.timeRef}
          onSkip={sequence.skip}
          onToggle={sequence.toggle}
          onPlay={sequence.retry}
        />
      ) : null}
    </>
  );
}
