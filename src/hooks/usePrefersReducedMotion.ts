import { useCallback, useState, useSyncExternalStore } from "react";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(MOTION_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMotionSwitch(): {
  paused: boolean;
  toggle: () => void;
  systemPrefersReduced: boolean;
} {
  const systemPrefersReduced = usePrefersReducedMotion();
  const [override, setOverride] = useState<boolean | null>(null);

  const paused = override ?? systemPrefersReduced;
  const toggle = useCallback(() => setOverride(!paused), [paused]);

  return { paused, toggle, systemPrefersReduced };
}
