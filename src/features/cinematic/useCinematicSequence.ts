import { useCallback, useEffect, useRef, useState } from "react";

import { dismissIntro } from "./intro.store";
import {
  BRAND_BEAT_MS,
  CLOSE_FADE_MS,
  LOAD_TIMEOUT_MS,
  REVEAL_LEAD_S,
  SKIP_RING_CIRCUMFERENCE,
  STATIC_BEAT_MS,
  formatClock,
} from "./media";

/**
 * The film's five acts, as one state machine:
 *
 *   brand   — the MORROW wordmark on the black void, while the film loads
 *   loading — the film is not ready yet; say so, keep Skip available
 *   ritual  — the film is playing, once, muted
 *   blocked — the browser refused muted autoplay; offer play or continue
 *   done    — the overlay has left and the homepage owns the frame
 *
 * `closing` overlaps `done`: the overlay fades while the page fades in, so the
 * hand-off reads as one shot rather than a cut to an empty screen.
 */
export type CinematicPhase = "brand" | "loading" | "ritual" | "blocked" | "reveal" | "done";

export type CinematicVideoHandlers = {
  onCanPlay: () => void;
  onLoadedMetadata: () => void;
  onTimeUpdate: () => void;
  onEnded: () => void;
  onError: () => void;
  onPlay: () => void;
  onPause: () => void;
};

export function useCinematicSequence(motionAllowed: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  const [phase, setPhase] = useState<CinematicPhase>("brand");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [paused, setPaused] = useState(false);
  const [closing, setClosing] = useState(false);

  const revealGuard = useRef(false);
  const skippedRef = useRef(false);
  const readyRef = useRef(false);
  const phaseRef = useRef<CinematicPhase>("brand");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  /** Ring + clock, written straight to the DOM on `timeupdate`. */
  const paintProgress = useCallback((current: number, duration: number) => {
    const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
    const ratio = safeDuration > 0 ? Math.min(1, Math.max(0, current / safeDuration)) : 0;
    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = String(SKIP_RING_CIRCUMFERENCE * (1 - ratio));
    }
    if (timeRef.current) {
      timeRef.current.textContent = `${formatClock(current)} / ${
        safeDuration > 0 ? formatClock(safeDuration) : "--:--"
      }`;
    }
  }, []);

  const reveal = useCallback(() => {
    if (revealGuard.current) return;
    revealGuard.current = true;
    setClosing(true);
    dismissIntro();
    window.setTimeout(() => setPhase("done"), CLOSE_FADE_MS);
  }, []);

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    try {
      await video.play();
      setPaused(false);
      setPhase((current) => (current === "ritual" ? current : "ritual"));
    } catch {
      // Muted autoplay is refused (low-power mode, strict policy). Show the
      // frame we do have and let the visitor start it themselves.
      setPaused(true);
      setPhase("blocked");
    }
  }, []);

  const skip = useCallback(() => {
    const video = videoRef.current;
    skippedRef.current = true;

    if (video) {
      video.muted = true;
      video.pause();
      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        try {
          video.currentTime = Math.max(0, duration - 0.05);
        } catch {
          // Metadata not ready yet; onCanPlay completes the seek.
        }
        paintProgress(duration, duration);
      }
    }

    setPaused(true);
    reveal();
  }, [paintProgress, reveal]);

  const toggle = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      try {
        await video.play();
      } catch {
        setPaused(true);
        setPhase("blocked");
      }
    } else {
      video.pause();
    }
  }, []);

  const retry = useCallback(() => {
    void play();
  }, [play]);

  /* ---------- brand beat, then hand over to the film ---------- */
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        if (phaseRef.current !== "brand") return;
        if (!motionAllowed) {
          reveal();
          return;
        }
        if (readyRef.current) {
          void play();
          return;
        }
        setPhase("loading");
      },
      motionAllowed ? BRAND_BEAT_MS : STATIC_BEAT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [motionAllowed, play, reveal]);

  /* ---------- an honest loading screen has a limit ---------- */
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => reveal(), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase, reveal]);

  /* ---------- video events ---------- */
  const onCanPlay = useCallback(() => {
    readyRef.current = true;
    setReady(true);
    const video = videoRef.current;
    if (!video) return;
    if (Number.isFinite(video.duration)) paintProgress(video.currentTime, video.duration);
    if (skippedRef.current && Number.isFinite(video.duration) && video.duration > 0) {
      try {
        video.currentTime = Math.max(0, video.duration - 0.05);
      } catch {
        // The next timeupdate will settle on the final frame.
      }
    }
    // The brand card already finished while the film was arriving.
    if (phase === "loading") void play();
  }, [paintProgress, phase, play]);

  const onLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    paintProgress(video.currentTime, video.duration);
  }, [paintProgress]);

  const onTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    paintProgress(video.currentTime, video.duration);

    if (
      phase === "ritual" &&
      Number.isFinite(video.duration) &&
      video.duration > 0 &&
      video.duration - video.currentTime <= REVEAL_LEAD_S
    ) {
      reveal();
    }
  }, [paintProgress, phase, reveal]);

  const onEnded = useCallback(() => reveal(), [reveal]);
  const onError = useCallback(() => {
    setError(true);
    reveal();
  }, [reveal]);
  const onPlay = useCallback(() => setPaused(false), []);
  const onPause = useCallback(() => setPaused(true), []);

  /* ---------- stop the film when the experience unmounts ---------- */
  useEffect(
    () => () => {
      const video = videoRef.current;
      if (video) {
        video.muted = true;
        video.pause();
      }
    },
    [],
  );

  return {
    videoRef,
    ringRef,
    timeRef,
    phase,
    ready,
    error,
    paused,
    closing,
    play,
    retry,
    skip,
    toggle,
    handlers: {
      onCanPlay,
      onLoadedMetadata,
      onTimeUpdate,
      onEnded,
      onError,
      onPlay,
      onPause,
    } satisfies CinematicVideoHandlers,
  };
}
