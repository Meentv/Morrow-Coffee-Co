/**
 * Camera choreography for the coffee ritual.
 *
 * Keyframes are plain data; `sampleCamera` interpolates between them with a
 * smoothstep so the camera never snaps at a boundary. Two compositions exist:
 * `landscape` (desktop/tablet) frames the cup right-of-centre with headline
 * room on the left; `portrait` (phones) pulls further back and drops the
 * framing target so the cup sits in the upper two-thirds with type beneath.
 *
 * The numbers are art direction, not physics: distances are in cup-radius-ish
 * world units (the cup is ~1 unit wide including the handle).
 */

import { clamp01, lerp, smoothstep } from "./timeline";

export type CameraPose = {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
};

type Keyframe = CameraPose & { at: number };

const LANDSCAPE_FOV = 34;
const PORTRAIT_FOV = 44;

const LANDSCAPE_KEYS: readonly Keyframe[] = [
  // Stage 1 — close on the empty cup, pulling back to reveal it.
  { at: 0.0, position: [0.5, 0.72, 1.12], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  { at: 0.13, position: [1.32, 0.86, 2.1], target: [0, 0.26, 0], fov: LANDSCAPE_FOV },
  // Stage 2/3 — settle into a three-quarter view over the pour.
  { at: 0.27, position: [1.05, 1.02, 1.95], target: [0, 0.34, 0], fov: LANDSCAPE_FOV },
  { at: 0.42, position: [0.78, 0.92, 1.78], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  // Stage 4 — orbit across the front while the spoon stirs.
  { at: 0.49, position: [0.0, 0.86, 1.74], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  { at: 0.56, position: [-0.6, 0.8, 1.78], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  // Stage 5 — watch the milk from the far side.
  { at: 0.72, position: [-0.92, 0.7, 1.94], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  // Stage 6/7 — pull back and square up for the pause.
  { at: 0.83, position: [-0.42, 0.6, 2.24], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  { at: 0.91, position: [0.0, 0.56, 2.42], target: [0, 0.3, 0], fov: LANDSCAPE_FOV },
  // Stage 8 — the reveal: target slides left so the cup lands right of centre,
  // leaving the left half of the frame for the headline.
  { at: 1.0, position: [0.12, 0.5, 2.52], target: [-0.44, 0.3, 0], fov: LANDSCAPE_FOV },
];

const PORTRAIT_KEYS: readonly Keyframe[] = [
  { at: 0.0, position: [0.5, 0.78, 1.5], target: [0, 0.32, 0], fov: PORTRAIT_FOV },
  { at: 0.13, position: [1.25, 0.95, 2.75], target: [0, 0.3, 0], fov: PORTRAIT_FOV },
  { at: 0.27, position: [1.0, 1.1, 2.6], target: [0, 0.36, 0], fov: PORTRAIT_FOV },
  { at: 0.42, position: [0.72, 1.0, 2.45], target: [0, 0.32, 0], fov: PORTRAIT_FOV },
  { at: 0.49, position: [0.0, 0.95, 2.42], target: [0, 0.32, 0], fov: PORTRAIT_FOV },
  { at: 0.56, position: [-0.58, 0.9, 2.46], target: [0, 0.32, 0], fov: PORTRAIT_FOV },
  { at: 0.72, position: [-0.9, 0.8, 2.6], target: [0, 0.32, 0], fov: PORTRAIT_FOV },
  { at: 0.83, position: [-0.4, 0.7, 2.95], target: [0, 0.3, 0], fov: PORTRAIT_FOV },
  { at: 0.91, position: [0.0, 0.64, 3.15], target: [0, 0.28, 0], fov: PORTRAIT_FOV },
  // Reveal: drop the target so the cup rises into the upper frame, leaving the
  // bottom third for the headline and CTAs.
  { at: 1.0, position: [0.08, 0.58, 3.3], target: [0, -0.16, 0], fov: PORTRAIT_FOV },
];

function sampleKeys(keys: readonly Keyframe[], progress: number): CameraPose {
  const p = clamp01(progress);
  const first = keys[0]!;
  if (p <= first.at) return first;
  const last = keys[keys.length - 1]!;
  if (p >= last.at) return last;

  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i]!;
    const b = keys[i + 1]!;
    if (p >= a.at && p <= b.at) {
      const t = smoothstep(a.at, b.at, p);
      return {
        position: [
          lerp(a.position[0], b.position[0], t),
          lerp(a.position[1], b.position[1], t),
          lerp(a.position[2], b.position[2], t),
        ],
        target: [
          lerp(a.target[0], b.target[0], t),
          lerp(a.target[1], b.target[1], t),
          lerp(a.target[2], b.target[2], t),
        ],
        fov: lerp(a.fov, b.fov, t),
      };
    }
  }
  return last;
}

export type Composition = "landscape" | "portrait";

/** The camera pose for a moment on the timeline in a given composition. */
export function sampleCamera(progress: number, composition: Composition): CameraPose {
  return sampleKeys(composition === "portrait" ? PORTRAIT_KEYS : LANDSCAPE_KEYS, progress);
}

/**
 * Intro (Act I) camera: starts wide with the cup low in frame beneath the
 * wordmark, pushes in as the bean arcs over, then dives into the cup for the
 * hand-off to the hero — the hero's own timeline begins close on the rim, so
 * the two shots cut on a match.
 */
export function sampleIntroCamera(progress: number): CameraPose {
  const approach = smoothstep(0.12, 0.58, progress);
  const dive = smoothstep(0.78, 1, progress);

  const wide: [number, number, number] = [1.3, 0.92, 2.4];
  const medium: [number, number, number] = [0.85, 0.62, 1.66];
  const inside: [number, number, number] = [0.02, 0.5, 0.17];

  const position: [number, number, number] = [
    lerp(lerp(wide[0], medium[0], approach), inside[0], dive),
    lerp(lerp(wide[1], medium[1], approach), inside[1], dive),
    lerp(lerp(wide[2], medium[2], approach), inside[2], dive),
  ];

  const target: [number, number, number] = [0, lerp(lerp(0.52, 0.3, approach), 0.36, dive), 0];

  return {
    position,
    target,
    fov: lerp(lerp(40, 35, approach), 30, dive),
  };
}
