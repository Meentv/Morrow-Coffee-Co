/**
 * Act I timeline — the MORROW entrance.
 *
 * Pure functions of a0 → 1 progress value, shared between the DOM overlay
 * (which choreographs the wordmark) and the3D scene (bean, network, glow,
 * camera). Keeping them here means the two halves cannot drift apart, and the
 * whole entrance can be unit-tested without a GPU.
 */

import { clamp01, smoothstep } from "./timeline";

/** Wall-clock length of the full entrance, in milliseconds. */
export const INTRO_DURATION_MS = 6400;

/** Progress at which the warm wash covers the frame and the fade-out begins. */
export const INTRO_FADE_AT = 0.94;

type Vec3 = [number, number, number];

const BEAN_START: Vec3 = [-1.7, 1.5, 0.75];
const BEAN_CONTROL: Vec3 = [-0.65, 1.8, 0.3];
const BEAN_DROP: Vec3 = [0.02, 0.95, 0];
const BEAN_REST: Vec3 = [0.03, 0.125, 0];

function quadraticBezier(a: Vec3, b: Vec3, c: Vec3, t: number): Vec3 {
  const inverse = 1 - t;
  return [
    inverse * inverse * a[0] + 2 * inverse * t * b[0] + t * t * c[0],
    inverse * inverse * a[1] + 2 * inverse * t * b[1] + t * t * c[1],
    inverse * inverse * a[2] + 2 * inverse * t * b[2] + t * t * c[2],
  ];
}

export type IntroBeanState = {
  visible: boolean;
  position: Vec3;
  rotation: Vec3;
};

/**
 * The seed's flight: a wide arc from off-frame left, over the cup, then a
 * short gravity drop to rest inside it. Rotation tumbles along the arc and
 * settles with the landing so the bean never spins in place.
 */
export function introBean(progress: number): IntroBeanState {
  const p = clamp01(progress);
  if (p < 0.17) return { visible: false, position: BEAN_REST, rotation: [0, 0, 0] };

  const arc = smoothstep(0.17, 0.5, p);
  const position = quadraticBezier(BEAN_START, BEAN_CONTROL, BEAN_DROP, arc);

  const fall = smoothstep(0.5, 0.58, p);
  if (fall > 0) {
    const gravity = fall * fall; // ease-in: it accelerates like a real drop
    position[0] = position[0] + (BEAN_REST[0] - position[0]) * gravity;
    position[1] = position[1] + (BEAN_REST[1] - position[1]) * gravity;
    position[2] = position[2] + (BEAN_REST[2] - position[2]) * gravity;
  }

  return {
    visible: true,
    position,
    rotation: [arc * 7.2 + fall * 1.5, arc * 2.2, arc * 4.6],
  };
}

/** Network bloom: spreads after the landing, dissolves before the dive. */
export function introNetworkPhase(progress: number): number {
  const p = clamp01(progress);
  return smoothstep(0.55, 0.72, p) * (1 - smoothstep(0.87, 0.97, p));
}

/**
 * Warm light rising inside the cup — metaphorical, not a thermometer. The
 * final surge is what the camera dives into, so the frame washes out with
 * light instead of clipping through ceramic.
 */
export function introGlow(progress: number): number {
  const p = clamp01(progress);
  return smoothstep(0.5, 0.72, p) * 1.6 + smoothstep(0.78, 0.95, p) * 5;
}

/** How hard the camera's look-target chases the bean (0–1). */
export function introCameraFollow(progress: number): number {
  const p = clamp01(progress);
  return smoothstep(0.2, 0.4, p) * (1 - smoothstep(0.52, 0.64, p)) * 0.45;
}
