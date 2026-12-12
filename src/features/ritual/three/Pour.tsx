import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * A pour stream: a thin cylinder from above the frame down to the liquid
 * surface, with a scrolling alpha shader so it reads as moving liquid rather
 * than a glass rod, plus an impact ring where it meets the drink.
 *
 * `getState` reports the stream's opacity (0 when idle); the surface height
 * is taken from the cup's full state so every stream lands on the drink.
 */

const STREAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const STREAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Fast vertical banding = the eye reads downward motion.
    float band = 0.72 + 0.28 * sin((vUv.y * 9.0 - uTime * 6.5) * 6.2831);
    // Soften the very top and bottom so the ends never show a hard cut.
    float ends = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
    float alpha = uOpacity * band * ends;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const TOP_Y = 1.9;

export type PourKind = "water" | "coffee" | "milk";

const COLORS: Record<PourKind, string> = {
  water: "#d8cdb9",
  coffee: "#2b1710",
  milk: "#f2ead9",
};

export function Pour({
  kind,
  getOpacity,
  getSurfaceY,
}: {
  kind: PourKind;
  /** Stream opacity for this pour — 0 when idle. */
  getOpacity: () => number;
  /** Current height of the drink's surface. */
  getSurfaceY: () => number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STREAM_VERTEX,
        fragmentShader: STREAM_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color(COLORS[kind]) },
          uTime: { value: 0 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [kind],
  );

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(COLORS[kind]),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [kind],
  );

  useFrame((frame) => {
    const root = rootRef.current;
    const stream = streamRef.current;
    if (!root || !stream) return;

    const opacity = getOpacity();
    const active = opacity > 0.01;
    root.visible = active;
    if (!active) {
      ringMaterial.opacity = 0;
      return;
    }

    const surfaceY = getSurfaceY();
    const length = Math.max(0.2, TOP_Y - surfaceY);

    // Authored 1 unit tall, scaled to the fall distance, centred on the span.
    stream.position.y = (TOP_Y + surfaceY) / 2;
    stream.scale.set(1, length, 1);

    material.uniforms.uTime!.value = frame.clock.elapsedTime;
    material.uniforms.uOpacity!.value = opacity;

    // Impact ring: one ripple looping every ~0.9s where the stream lands.
    const ring = ringRef.current;
    if (ring) {
      const phase = (frame.clock.elapsedTime * 1.1) % 1;
      const radius = 0.05 + phase * 0.16;
      ring.position.y = surfaceY + 0.003;
      ring.scale.set(radius, radius, 1);
      ringMaterial.opacity = opacity * (1 - phase) * 0.5;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      <group ref={streamRef}>
        <mesh material={material}>
          <cylinderGeometry args={[0.024, 0.03, 1, 12, 1, true]} />
        </mesh>
      </group>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} material={ringMaterial}>
        <ringGeometry args={[0.8, 1, 32]} />
      </mesh>
    </group>
  );
}
