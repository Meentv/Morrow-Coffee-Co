import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The studio: ground, fog, key/fill/rim lighting, and an image-based
 * environment baked at runtime from three's procedural RoomEnvironment.
 *
 * The environment matters more than the lights here — clearcoat ceramic and a
 * metal spoon need something to reflect or they read as flat plastic. Room-
 * Environment is generated on the GPU from geometry, so it costs no download
 * and no network request (the scene must work offline and behind firewalls).
 */

export function Studio({ shadowMapSize = 1024 }: { shadowMapSize?: number }) {
  const scene = useThree((state) => state.scene);
  const gl = useThree((state) => state.gl);

  const environment = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    pmrem.dispose();
    room.dispose?.();
    return target.texture;
  }, [gl]);

  useEffect(() => {
    const previous = scene.environment;
    const previousIntensity = scene.environmentIntensity;
    scene.environment = environment;
    scene.environmentIntensity = 0.45;
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = previousIntensity;
      environment.dispose();
    };
  }, [scene, environment]);

  return (
    <>
      <color attach="background" args={["#17110e"]} />
      <fogExp2 attach="fog" args={["#17110e", 0.17]} />

      <ambientLight intensity={0.55} color="#e8d8bd" />

      {/* Key: high front-left, the one that shapes the cup and casts the shadow. */}
      <directionalLight
        position={[2.6, 4.2, 1.8]}
        intensity={2.6}
        color="#fff6e8"
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
        shadow-bias={-0.0004}
      />

      {/* Fill from the far side so the shadow edge never goes pure black. */}
      <directionalLight position={[-3, 1.6, -1.2]} intensity={0.5} color="#e8d8bd" />

      {/* Rim: separates the cup silhouette from the espresso ground. */}
      <directionalLight position={[-0.8, 2.4, -3]} intensity={1.1} color="#f6f0e7" />

      {/* The floor — same value as the fog and background, so the cup appears
          to sit in a pool of shadow rather than on a visible plane. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#17110e" roughness={0.96} metalness={0} />
      </mesh>
    </>
  );
}
