import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { getSpoonMaterial } from "./geometry";

/**
 * The spoon. Enters from above, stirs in a circle (its own spin plus an
 * orbital offset), rests against the rim through the milk stage, then lifts
 * out while the drink finishes.
 *
 * `getState` returns the handle's y position and stir intensity — both pure
 * functions of the ritual timeline, so scrubbing backward retraces the exact
 * same path.
 */
export function Spoon({
  getState,
}: {
  getState: () => { y: number; stir: number };
}) {
  const groupRef = useRef<THREE.Group>(null);
  const material = getSpoonMaterial();

  const bowlGeometry = useMemo(() => new THREE.SphereGeometry(0.085, 24, 16), []);
  const handleGeometry = useMemo(() => new THREE.CylinderGeometry(0.015, 0.021, 0.56, 12), []);

  useFrame((frame) => {
    const group = groupRef.current;
    if (!group) return;
    const { y, stir } = getState();
    const hidden = y > 1.4;
    group.visible = !hidden;
    if (hidden) return;

    const time = frame.clock.elapsedTime;
    // Orbital stir: offset around the centre, scaled by stir intensity.
    const orbit = 0.1 * stir;
    group.position.set(Math.sin(time * 5.4) * orbit, y, Math.cos(time * 5.4) * orbit);
    group.rotation.set(
      0.34 + stir * Math.sin(time * 5.4) * 0.12,
      time * 1.6 * stir,
      stir * Math.cos(time * 5.4) * 0.16,
    );
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={bowlGeometry} material={material} scale={[0.74, 0.4, 1]} castShadow />
      <mesh
        geometry={handleGeometry}
        material={material}
        position={[0, 0.3, -0.16]}
        rotation={[0.36, 0, 0]}
        castShadow
      />
    </group>
  );
}
