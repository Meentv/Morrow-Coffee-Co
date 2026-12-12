import { describe, expect, it } from "vitest";

import {
  AUTO_PLAY_END,
  RITUAL_STAGES,
  clamp01,
  lerp,
  mapRange,
  ritualSceneState,
  smoothstep,
  stageAt,
  stageIndexAt,
  stageProgressAt,
} from "./timeline";

/**
 * The timeline is the contract every scene component reads from — if these
 * numbers drift, the hero, the stage rail and the accessibility announcements
 * drift with them. These tests pin the brief's structure: eight stages, in
 * order, auto-play ending just past the water.
 */

describe("ritual timeline: stage structure", () => {
  it("has exactly the eight stages from the brief, in order", () => {
    expect(RITUAL_STAGES).toHaveLength(8);
    expect(RITUAL_STAGES.map((stage) => stage.id)).toEqual([
      "establish",
      "water",
      "coffee",
      "spoon",
      "milk",
      "finish",
      "pause",
      "reveal",
    ]);
  });

  it("starts at 0 and only ever moves forward", () => {
    expect(RITUAL_STAGES[0]?.from).toBe(0);
    for (let index = 1; index < RITUAL_STAGES.length; index += 1) {
      const previous = RITUAL_STAGES[index - 1]!.from;
      const current = RITUAL_STAGES[index]!.from;
      expect(current).toBeGreaterThan(previous);
    }
  });

  it("keeps auto-play inside the first quarter of the sequence", () => {
    expect(AUTO_PLAY_END).toBeGreaterThan(RITUAL_STAGES[0]!.from);
    expect(AUTO_PLAY_END).toBeLessThan(RITUAL_STAGES[2]!.from);
    expect(AUTO_PLAY_END).toBeLessThanOrEqual(0.22);
  });
});

describe("ritual timeline: lookup helpers", () => {
  it("clamps into 0..1", () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(9)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("maps ranges with clamping on both ends", () => {
    // mapRange(value, in0, in1, out0, out1)
    expect(mapRange(-5, 0, 10, 0, 1)).toBe(0);
    expect(mapRange(5, 0, 10, 0, 1)).toBe(0.5);
    expect(mapRange(50, 0, 10, 0, 1)).toBe(1);
    // Degenerate input range must not divide by zero — it returns out0.
    expect(mapRange(4, 4, 4, 0, 1)).toBe(0);
  });

  it("smoothstep is 0 below edge0, 1 above edge1, eased between", () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5, 5);
    expect(smoothstep(0, 1, 0.25)).toBeLessThan(0.25);
  });

  it("lerps linearly", () => {
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 1)).toBe(20);
    expect(lerp(10, 20, 0.5)).toBe(15);
  });

  it("resolves the stage for any progress, including the endpoints", () => {
    expect(stageIndexAt(0)).toBe(0);
    expect(stageIndexAt(1)).toBe(RITUAL_STAGES.length - 1);
    expect(stageAt(0).id).toBe("establish");
    expect(stageAt(1).id).toBe("reveal");
    // Just before a boundary stays on the previous stage.
    expect(stageAt(0.909).id).toBe("pause");
    expect(stageAt(0.91).id).toBe("reveal");
  });

  it("reports per-stage progress that ends exactly at 1", () => {
    const revealStart = RITUAL_STAGES[7]!.from;
    expect(stageProgressAt(revealStart)).toBe(0);
    expect(stageProgressAt(1)).toBeCloseTo(1, 10);
    // Mid-stage progress is inside (0, 1).
    const mid = (RITUAL_STAGES[1]!.from + RITUAL_STAGES[2]!.from) / 2;
    const progress = stageProgressAt(mid);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(1);
  });
});

describe("ritual timeline: scene state", () => {
  it("keeps the fill and the mixes monotonic as the ritual progresses", () => {
    let previousFill = 0;
    let previousCoffee = 0;
    let previousMilk = 0;
    for (let progress = 0; progress <= 1; progress += 0.05) {
      const state = ritualSceneState(progress);
      expect(state.fill).toBeGreaterThanOrEqual(previousFill);
      expect(state.coffeeMix).toBeGreaterThanOrEqual(previousCoffee);
      expect(state.milkMix).toBeGreaterThanOrEqual(previousMilk);
      previousFill = state.fill;
      previousCoffee = state.coffeeMix;
      previousMilk = state.milkMix;
    }
  });

  it("starts an empty clear cup and ends with a full milky drink", () => {
    const start = ritualSceneState(0);
    expect(start.fill).toBe(0);
    expect(start.coffeeMix).toBe(0);
    expect(start.milkMix).toBe(0);

    const end = ritualSceneState(1);
    // The cup fills to 78% — the level the scene was art-directed to.
    expect(end.fill).toBeCloseTo(0.78, 5);
    expect(end.coffeeMix).toBeCloseTo(1, 5);
    expect(end.milkMix).toBeCloseTo(1, 5);
    expect(end.reveal).toBeCloseTo(1, 5);
  });

  it("runs every pour only inside its own window", () => {
    // Water before coffee before milk — each stream is off outside its range.
    expect(ritualSceneState(0).pour.water).toBe(0);
    expect(ritualSceneState(0.2).pour.water).toBeGreaterThan(0);
    expect(ritualSceneState(0.5).pour.water).toBe(0);

    expect(ritualSceneState(0.35).pour.coffee).toBeGreaterThan(0);
    expect(ritualSceneState(0.1).pour.coffee).toBe(0);
    expect(ritualSceneState(0.6).pour.coffee).toBe(0);

    expect(ritualSceneState(0.65).pour.milk).toBeGreaterThan(0);
    expect(ritualSceneState(0.3).pour.milk).toBe(0);
    expect(ritualSceneState(0.9).pour.milk).toBe(0);
  });

  it("drops the spoon in, stirs, and lifts it out again", () => {
    const before = ritualSceneState(0.4);
    const during = ritualSceneState(0.5);
    const after = ritualSceneState(0.9);

    expect(before.spoon.stir).toBe(0);
    expect(during.spoon.stir).toBeGreaterThan(0);
    expect(after.spoon.stir).toBe(0);
    // The spoon sits low while stirring and is lifted high by the end.
    expect(during.spoon.y).toBeLessThan(before.spoon.y);
    expect(after.spoon.y).toBeGreaterThan(during.spoon.y);
  });

  it("never renders a NaN for any progress value", () => {
    for (const progress of [0, 0.13, 0.27, 0.42, 0.56, 0.72, 0.83, 0.91, 1]) {
      const state = ritualSceneState(progress);
      const numbers = [
        state.fill,
        state.coffeeMix,
        state.milkMix,
        state.art,
        state.swirl,
        state.steam,
        state.pour.water,
        state.pour.coffee,
        state.pour.milk,
        state.spoon.y,
        state.spoon.stir,
        state.reveal,
      ];
      for (const value of numbers) {
        expect(Number.isFinite(value), `value at ${progress}`).toBe(true);
      }
    }
  });
});
