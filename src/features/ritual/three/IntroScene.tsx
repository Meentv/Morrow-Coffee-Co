import { Canvas } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { Bean } from "./Bean";
import { Cup } from "./Cup";
import { Network } from "./Network";
import { Studio } from "./Studio";
import { introCameraFollow, introBean, introGlow, introNetworkPhase } from "../introTimeline";
import { sampleIntroCamera } from "../camera";
import { introProgress } from "../stores";
import type { QualityProfile } from "../useWebGL";

/**
 * Act I — the entrance, as a ready-to-mount canvas.
 *
 * Loads as its own lazy chunk, exactly like the hero: three.js never enters
 * the initial bundle. The DOM overlay (wordmark, editorial line, controls)
 * lives in RitualIntro and sits above this canvas.
 */
export default function IntroScene({ quality }: { quality: QualityProfile }) {
  return (
    <Canvas
      shadows
      dpr={[1, quality.maxDpr]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 40, position: [1.3, 0.92, 2.4], near: 0.05, far: 40 }}
      frameloop="always"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
    >
      <Studio shadowMapSize={quality.shadowMapSize} />
      <IntroCameraRig />
      <Cup />
      <IntroBean />
      <IntroGlow />
      <Network
        getPhase={() => introNetworkPhase(introProgress.get())}
        nodeCount={quality.networkNodes}
      />
    </Canvas>
  );
}

function IntroCameraRig() {
  const lookTarget = useRef(new THREE.Vector3(0, 0.52, 0));

  useFrame(({ camera, clock }) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    const progress = introProgress.get();
    const pose = sampleIntroCamera(progress);
    const bean = introBean(progress);
    const follow = introCameraFollow(progress);

    // Chase the seed while it arcs: bias the look-target toward it, then let
    // go as it lands so the dive stays locked on the cup.
    const target: [number, number, number] = [
      pose.target[0] + (bean.position[0] * 0.55 - pose.target[0]) * follow,
      pose.target[1] + (bean.position[1] * 0.5 - pose.target[1]) * follow,
      pose.target[2] + (bean.position[2] * 0.55 - pose.target[2]) * follow,
    ];

    const drift = 0.01;
    const time = clock.elapsedTime;
    camera.position.set(
      pose.position[0] + Math.sin(time * 0.5) * drift,
      pose.position[1] + Math.sin(time * 0.37 + 2) * drift * 0.6,
      pose.position[2],
    );
    lookTarget.current.set(target[0], target[1], target[2]);
    camera.lookAt(lookTarget.current);

    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

function IntroBean() {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const state = introBean(introProgress.get());
    group.visible = state.visible;
    if (!state.visible) return;
    group.position.set(state.position[0], state.position[1], state.position[2]);
    group.rotation.set(state.rotation[0], state.rotation[1], state.rotation[2]);
  });

  return (
    <group ref={ref} visible={false}>
      <Bean />
    </group>
  );
}

function IntroGlow() {
  const lightRef = useRef<THREE.PointLight>(null);
  const discRef = useRef<THREE.Mesh>(null);

  const discMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#f2ae6b"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  useFrame(() => {
    const glow = introGlow(introProgress.get());
    if (lightRef.current) lightRef.current.intensity = Math.min(glow, 6.5);
    if (discRef.current) {
      discRef.current.visible = glow > 0.02;
      discMaterial.opacity = Math.min(1, glow * 0.6);
    }
  });

  return (
    <>
      <pointLight ref={lightRef} position={[0, 0.32, 0]} color="#e8a055" distance={3.5} decay={2} />
      <mesh
        ref={discRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.095, 0]}
        material={discMaterial}
        visible={false}
      >
        <circleGeometry args={[0.3, 48]} />
      </mesh>
    </>
  );
}
