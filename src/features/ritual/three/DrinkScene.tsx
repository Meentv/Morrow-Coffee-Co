import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";

import { Cup } from "./Cup";
import { Liquid, type LiquidState } from "./Liquid";
import { Steam } from "./Steam";
import { Studio } from "./Studio";
import type { DrinkPresentation } from "@/features/menu/types";

/**
 * The interactive menu cup — the same vessel as the hero, presented as a
 * product shot: slow turntable, drink-specific liquid, steam on the hot ones.
 *
 * `presentation` maps a menu item to its drink build. The mapping lives in the
 * menu data (not here) so a product's look and its listing can never drift
 * apart.
 *
 * Reduced-motion visitors get the same composition without the turntable —
 * a still3D product shot rather than no shot at all.
 */

type CameraPose3 = { position: [number, number, number]; target: [number, number, number] };

type Preset = {
  vessel: "cup" | "glass";
  liquid: LiquidState;
  steam: number;
  camera: CameraPose3;
};

const HOT_BASE: LiquidState = {
  fill: 0.76,
  coffeeMix: 1,
  milkMix: 0,
  art: 0,
  swirl: 0.06,
};

const CUP_CAMERA: CameraPose3 = { position: [0.9, 0.74, 1.95], target: [0, 0.3, 0] };

const PRESETS: Record<Exclude<DrinkPresentation, "none">, Preset> = {
  espresso: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.3, swirl: 0.14 },
    steam: 0.55,
    camera: { position: [0.8, 0.66, 1.8], target: [0, 0.26, 0] },
  },
  filter: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.72, swirl: 0.1 },
    steam: 0.5,
    camera: CUP_CAMERA,
  },
  latte: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.78, milkMix: 0.9, art: 1, swirl: 0.04 },
    steam: 0.4,
    camera: CUP_CAMERA,
  },
  cappuccino: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.7, milkMix: 0.62, art: 1, swirl: 0.05 },
    steam: 0.45,
    camera: CUP_CAMERA,
  },
  mocha: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.74, coffeeMix: 0.85, milkMix: 0.5, art: 0.75, swirl: 0.05 },
    steam: 0.42,
    camera: CUP_CAMERA,
  },
  tea: {
    vessel: "cup",
    liquid: { ...HOT_BASE, fill: 0.7, coffeeMix: 0.42, milkMix: 0, art: 0, swirl: 0.05 },
    steam: 0.5,
    camera: CUP_CAMERA,
  },
  iced: {
    vessel: "glass",
    liquid: { fill: 0.74, coffeeMix: 1, milkMix: 0.3, art: 0, swirl: 0.1 },
    steam: 0,
    camera: { position: [0.9, 0.8, 2.05], target: [0, 0.36, 0] },
  },
};

export default function DrinkScene({
  presentation,
  reducedMotion = false,
}: {
  presentation: Exclude<DrinkPresentation, "none">;
  reducedMotion?: boolean;
}) {
  // PRESETS is total over DrinkPresentation; the fallback only exists to
  // satisfy noUncheckedIndexedAccess and is unreachable at runtime.
  const preset = PRESETS[presentation] ?? PRESETS.latte;

  const getState = useMemo(() => () => preset.liquid, [preset]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
      camera={{ fov: 32, position: [0.9, 0.74, 1.95], near: 0.05, far: 30 }}
      frameloop="always"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
    >
      <Studio shadowMapSize={512} />
      <DrinkCameraRig pose={preset.camera} />
      <Turntable reducedMotion={reducedMotion}>
        {preset.vessel === "cup" ? <Cup /> : <Glass />}
        <Liquid getState={getState} vessel={preset.vessel} />
      </Turntable>
      <Steam getIntensity={() => preset.steam} count={preset.steam > 0 ? 34 : 0} />
    </Canvas>
  );
}

/**
 * The slow product turntable. It lives inside the Canvas because R3F hooks
 * (`useFrame`) only work in the renderer's tree — calling one in `DrinkScene`
 * itself throws and takes the whole page down.
 */
function Turntable({ reducedMotion, children }: { reducedMotion: boolean; children: ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((frame, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.28;
    groupRef.current.position.y = Math.sin(frame.clock.elapsedTime * 0.8) * 0.008;
  });

  return <group ref={groupRef}>{children}</group>;
}

/**
 * Selecting a different drink re-frames the shot — damped rather than cut, so
 * the cup appears to be turned and re-lit between products instead of
 * teleporting.
 */
function DrinkCameraRig({ pose }: { pose: CameraPose3 }) {
  const positionTarget = useMemo(() => new THREE.Vector3(...pose.position), [pose]);
  const lookTarget = useMemo(() => new THREE.Vector3(...pose.target), [pose]);
  const lookAt = useRef(new THREE.Vector3(0, 0.3, 0));

  useFrame(({ camera }, delta) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const damping = 1 - Math.exp(-delta * 5);

    camera.position.lerp(positionTarget, damping);
    lookAt.current.lerp(lookTarget, damping);
    camera.lookAt(lookAt.current);
  });

  return null;
}

/** A tumbler for the iced builds — thin, transparent, with ice. */
function Glass() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.27, 0.235, 0.62, 48, 1, false]} />
        <meshPhysicalMaterial
          color="#e9eef0"
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.08}
          depthWrite={false}
        />
      </mesh>
      {/* Ice: three simple cubes, offset so they read as floating. */}
      {(
        [
          [0.07, 0.5, 0.02, 0.4],
          [-0.06, 0.44, -0.05, 1.1],
          [0.02, 0.38, 0.08, 2.2],
        ] as const
      ).map(([x, y, z, rotation]) => (
        <mesh key={`${x}-${y}`} position={[x, y, z]} rotation={[rotation, rotation * 0.7, 0.2]}>
          <boxGeometry args={[0.11, 0.11, 0.11]} />
          <meshPhysicalMaterial
            color="#f4f8f9"
            transparent
            opacity={0.5}
            roughness={0.15}
            metalness={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
