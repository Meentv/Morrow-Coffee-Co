import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

import { Cup } from "./Cup";
import { Liquid } from "./Liquid";
import { Pour } from "./Pour";
import { CameraRig } from "./CameraRig";
import { Spoon } from "./Spoon";
import { Steam } from "./Steam";
import { Studio } from "./Studio";
import { liquidSurfaceY } from "./geometry";
import { ritualSceneState } from "../timeline";
import { ritualProgress } from "../stores";
import type { QualityProfile } from "../useWebGL";

/**
 * Act II — the coffee-making sequence, as a ready-to-mount canvas.
 *
 * Every child reads the same source of truth (`ritualProgress` →
 * `ritualSceneState`), so the DOM overlay, the camera and the liquid can never
 * disagree about which stage the visitor is in.
 *
 * This module is loaded through React.lazy: nothing in the initial bundle
 * imports three.js until the hero canvas actually mounts.
 */
export default function RitualScene({
  quality,
  frameloop = "always",
}: {
  quality: QualityProfile;
  frameloop?: "always" | "never" | "demand";
}) {
  // One shared getter so the timeline is evaluated once per frame no matter
  // how many components ask for it.
  const getSceneState = useMemo(() => {
    let lastProgress = -1;
    let cached = ritualSceneState(0);
    return () => {
      const progress = ritualProgress.get();
      if (progress !== lastProgress) {
        cached = ritualSceneState(progress);
        lastProgress = progress;
      }
      return cached;
    };
  }, []);

  const getProgress = useMemo(() => () => ritualProgress.get(), []);
  const getSurfaceY = useMemo(
    () => () => liquidSurfaceY(getSceneState().fill),
    [getSceneState],
  );

  return (
    <Canvas
      shadows
      dpr={[1, quality.maxDpr]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 34, position: [0.5, 0.72, 1.12], near: 0.05, far: 40 }}
      frameloop={frameloop}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
    >
      <Studio shadowMapSize={quality.shadowMapSize} />
      <CameraRig getProgress={getProgress} />
      <Cup />
      <Liquid getState={getSceneState} />
      <Pour
        kind="water"
        getOpacity={() => getSceneState().pour.water}
        getSurfaceY={getSurfaceY}
      />
      <Pour
        kind="coffee"
        getOpacity={() => getSceneState().pour.coffee}
        getSurfaceY={getSurfaceY}
      />
      <Pour
        kind="milk"
        getOpacity={() => getSceneState().pour.milk}
        getSurfaceY={getSurfaceY}
      />
      <Spoon getState={() => getSceneState().spoon} />
      <Steam getIntensity={() => getSceneState().steam} count={quality.steamParticles} />
    </Canvas>
  );
}
