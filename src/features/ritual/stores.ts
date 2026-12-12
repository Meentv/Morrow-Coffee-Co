/**
 * Tiny external stores for the ritual experience.
 *
 * The3D scene reads progress inside `useFrame` at 60fps — putting that value
 * in React state would re-render the whole hero on every frame. Instead the
 * value lives in a module-level store; components either subscribe with
 * `useSyncExternalStore` (stage label — changes rarely) or write straight to a
 * DOM node from the subscription callback (progress bars — never re-render).
 */

import { useSyncExternalStore } from "react";

import { stageIndexAt } from "./timeline";

type Listener = () => void;

export type NumberStore = {
  get: () => number;
  set: (value: number) => void;
  subscribe: (listener: Listener) => () => void;
};

function createNumberStore(initial: number): NumberStore {
  let value = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => value,
    set: (next) => {
      if (next === value) return;
      value = next;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** Act II — the scroll/autoplay-driven position on the coffee timeline. */
export const ritualProgress = createNumberStore(0);

/** Act I — the intro's own timeline, 0 → 1 over its duration. */
export const introProgress = createNumberStore(0);

/* ---------- Intro lifecycle ---------- */

export type IntroStatus = "playing" | "done";

const introListeners = new Set<Listener>();
let introStatus: IntroStatus = "playing";

export function getIntroStatus(): IntroStatus {
  return introStatus;
}

/**
 * Dismiss the intro. Idempotent — the auto-timer, the skip button and the
 * Escape key can all call it, and only the first transition notifies.
 */
export function dismissIntro(): void {
  if (introStatus === "done") return;
  introStatus = "done";
  introProgress.set(1);
  for (const listener of introListeners) listener();
}

function subscribeIntro(listener: Listener): () => void {
  introListeners.add(listener);
  return () => {
    introListeners.delete(listener);
  };
}

export function useIntroStatus(): IntroStatus {
  return useSyncExternalStore(subscribeIntro, getIntroStatus, getIntroStatus);
}

/* ---------- Act II subscriptions ---------- */

/** The current stage index — re-renders only when the stage actually changes. */
export function useRitualStageIndex(): number {
  return useSyncExternalStore(
    (listener) => ritualProgress.subscribe(listener),
    () => stageIndexAt(ritualProgress.get()),
    () => 0,
  );
}

/**
 * Run `onChange(progress)` on every store update. Used to drive DOM writes
 * (bar widths, opacities) without a React render. Returns an unsubscribe.
 */
export function onRitualProgress(onChange: (progress: number) => void): () => void {
  return ritualProgress.subscribe(() => onChange(ritualProgress.get()));
}
