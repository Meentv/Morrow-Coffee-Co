/**
 * Whether the cinematic entrance is still playing.
 *
 * The entrance lives at the app shell (it plays on every full entry, including
 * a deep link), while the homepage hero needs to know when to bring its copy
 * in. A tiny external store keeps both halves in step without a provider.
 *
 * Deliberately in-memory only: a full page load starts the ritual again, which
 * is the brief's direction. Client-side navigation does not.
 */

import { useSyncExternalStore } from "react";

type Listener = () => void;
export type IntroStatus = "playing" | "done";

let status: IntroStatus = "playing";
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Dismiss the entrance. Idempotent — auto-reveal, Skip, Escape and a video
 * failure can all call it, and only the first transition notifies.
 */
export function dismissIntro(): void {
  if (status === "done") return;
  status = "done";
  emit();
}

/** Test seam: each rendered app should start with the entrance playing. */
export function resetIntroStatus(): void {
  status = "playing";
  emit();
}

export function useIntroStatus(): IntroStatus {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "playing" as const,
  );
}
