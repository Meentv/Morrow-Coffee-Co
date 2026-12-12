/**
 * The coffee ritual timeline — pure maths, no React, no three.js.
 *
 * The whole Act II sequence is a single scalar `progress` in [0, 1]. Every
 * visual ingredient (fill level, pour windows, spoon path, steam, camera) is a
 * deterministic function of that scalar, which is what makes the sequence
 * scrubbable: scrolling backward plays the exact same states in reverse.
 *
 * Stage windows are the contract between the DOM overlay (which announces the
 * eight stages) and the 3D scene (which animates them). Keep them in sync by
 * reading RITUAL_STAGES from both sides — never re-declare the boundaries.
 */

export type RitualStage = {
  id: string;
  /** Short label for the stage rail. */
  label: string;
  /** Longer line announced in the live region. */
  caption: string;
  /** Inclusive start of the stage on the [0, 1] timeline. */
  from: number;
};

/** The eight stages of the coffee-making sequence, in order. */
export const RITUAL_STAGES = [
  { id: "establish", label: "The cup", caption: "Stage 1 — the cup", from: 0 },
  { id: "water", label: "The water", caption: "Stage 2 — hot water pours", from: 0.13 },
  { id: "coffee", label: "The coffee", caption: "Stage 3 — coffee enters the cup", from: 0.27 },
  { id: "spoon", label: "The stir", caption: "Stage 4 — a spoon stirs the drink", from: 0.42 },
  { id: "milk", label: "The milk", caption: "Stage 5 — milk folds in", from: 0.56 },
  { id: "finish", label: "The finish", caption: "Stage 6 — steam rises", from: 0.72 },
  { id: "pause", label: "The pause", caption: "Stage 7 — the drink settles", from: 0.83 },
  { id: "reveal", label: "The reveal", caption: "Stage 8 — your moment", from: 0.91 },
] as const satisfies readonly RitualStage[];

export type RitualStageId = (typeof RITUAL_STAGES)[number]["id"];

/**
 * How much of the sequence plays automatically before the visitor takes over
 * with scroll. Ends just past the water stage so the first thing a visitor
 * sees unaided is the ritual beginning, exactly as the brief asks.
 */
export const AUTO_PLAY_END = 0.22;

export function clamp01(value: number): number {
  // `!(value >= 0)` also catches NaN: a non-finite progress value must not
  // leak NaN into the scene graph, so it clamps to 0 like a negative would.
  if (!(value >= 0)) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Hermite smoothstep between two edges. */
export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge0 === edge1) return value < edge0 ? 0 : 1;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Linear map with clamped output. */
export function mapRange(
  value: number,
  in0: number,
  in1: number,
  out0: number,
  out1: number,
): number {
  if (in0 === in1) return out0;
  const t = clamp01((value - in0) / (in1 - in0));
  return out0 + (out1 - out0) * t;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Index of the stage containing `progress`. */
export function stageIndexAt(progress: number): number {
  const p = clamp01(progress);
  let index = 0;
  for (let i = 0; i < RITUAL_STAGES.length; i += 1) {
    const stage = RITUAL_STAGES[i];
    if (stage && p >= stage.from) index = i;
  }
  return index;
}

export function stageAt(progress: number): RitualStage {
  const stage = RITUAL_STAGES[stageIndexAt(progress)];
  // RITUAL_STAGES is non-empty and stageIndexAt always returns a valid index.
  return stage ?? RITUAL_STAGES[0]!;
}

/** Progress of the *current* stage in [0, 1] — drives the rail fill. */
export function stageProgressAt(progress: number): number {
  const index = stageIndexAt(progress);
  const current = RITUAL_STAGES[index]!;
  const next = RITUAL_STAGES[index + 1];
  const end = next ? next.from : 1;
  if (end === current.from) return 1;
  return clamp01((clamp01(progress) - current.from) / (end - current.from));
}

/* ---------- Derived scene state ---------- */

/**
 * Everything the 3D scene needs, derived from the timeline.
 *
 * Returned fresh on every call — it is a plain value object read inside
 * `useFrame`, never stored in React state.
 */
export type RitualSceneState = {
  /** Liquid fill as a fraction of the inner cup height. */
  fill: number;
  /** 0 = clear hot water, 1 = full coffee colour. */
  coffeeMix: number;
  /** 0 = black coffee, 1 = milky. */
  milkMix: number;
  /** Latte-art pattern reveal. */
  art: number;
  /** Stir intensity — warps the surface pattern. */
  swirl: number;
  /** Steam density. */
  steam: number;
  /** Pour streams: opacity of each, 0 when idle. */
  pour: { water: number; coffee: number; milk: number };
  /** Spoon: y position of the handle top, and how hard it stirs. */
  spoon: { y: number; stir: number };
  /** Final composition shift (0 → 1 across the reveal stage). */
  reveal: number;
};

const FILL_WATER_END = 0.52;
const FILL_COFFEE_END = 0.7;
const FILL_MILK_END = 0.78;

export function ritualSceneState(progress: number): RitualSceneState {
  const p = clamp01(progress);

  // Piecewise, not max-of-ramps: mapRange clamps its *output* to out0 before
  // the input window, so a max() over three ramps would hold the last ramp's
  // start value (0.7) from progress 0 — the cup would begin three-quarters
  // full before any water arrives. Each branch also carries the hold between
  // windows (0.27–0.28, 0.42–0.57) at the previous end level.
  const fill =
    p < 0.28
      ? mapRange(p, 0.14, 0.27, 0, FILL_WATER_END)
      : p < 0.57
        ? mapRange(p, 0.28, 0.42, FILL_WATER_END, FILL_COFFEE_END)
        : mapRange(p, 0.57, 0.72, FILL_COFFEE_END, FILL_MILK_END);

  const coffeeMix = smoothstep(0.28, 0.42, p);
  const milkMix = smoothstep(0.57, 0.71, p);
  const art = smoothstep(0.63, 0.72, p);

  // Swirl: coffee pour starts it, the spoon drives it hard, it settles after.
  const swirl =
    mapRange(p, 0.28, 0.42, 0, 0.35) * (1 - smoothstep(0.45, 0.56, p)) +
    smoothstep(0.45, 0.5, p) * (1 - smoothstep(0.56, 0.72, p)) +
    smoothstep(0.56, 0.72, p) * 0.18 * (1 - smoothstep(0.72, 0.86, p));

  const steam =
    smoothstep(0.16, 0.27, p) * 0.25 +
    smoothstep(0.7, 0.84, p) * 0.75;

  const pour = {
    water: smoothstep(0.14, 0.17, p) * (1 - smoothstep(0.25, 0.28, p)),
    coffee: smoothstep(0.28, 0.31, p) * (1 - smoothstep(0.4, 0.43, p)),
    milk: smoothstep(0.57, 0.6, p) * (1 - smoothstep(0.69, 0.72, p)),
  };

  // Spoon: descends, stirs, rests against the rim through the milk stage,
  // then lifts out while the drink finishes.
  const spoonY =
    mapRange(p, 0.42, 0.46, 1.6, 0.34) * (1 - smoothstep(0.73, 0.79, p)) +
    smoothstep(0.73, 0.79, p) * 1.9;
  const stir = smoothstep(0.45, 0.48, p) * (1 - smoothstep(0.54, 0.57, p));
  const spoon = { y: spoonY, stir };

  return {
    fill,
    coffeeMix,
    milkMix,
    art,
    swirl: clamp01(swirl),
    steam: clamp01(steam),
    pour,
    spoon,
    reveal: smoothstep(0.91, 1, p),
  };
}
