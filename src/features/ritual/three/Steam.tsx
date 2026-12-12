import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { getSoftDotTexture, liquidSurfaceY } from "./geometry";

/**
 * Steam: a small particle system rising off the drink's surface.
 *
 * Positions are recomputed each frame from a per-particle seed, so the whole
 * field loops seamlessly and fades at both ends of every particle's life.
 * Colour carries the fade (vertex colours × global opacity), which keeps the
 * blend cheap — no per-particle materials, no textures beyond one shared
 * canvas dot.
 */
export function Steam({
  getIntensity,
  count = 80,
}: {
  /** 0–1 density. The ritual drives it from the timeline. */
  getIntensity: () => number;
  count?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4); // angle, speed, radius, phase

    for (let i = 0; i < count; i += 1) {
      seeds[i * 4] = Math.random() * Math.PI * 2;
      seeds[i * 4 + 1] = 0.12 + Math.random() * 0.16;
      seeds[i * 4 + 2] = 0.4 + Math.random() * 0.6;
      seeds[i * 4 + 3] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      map: getSoftDotTexture(),
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      opacity: 0,
      sizeAttenuation: true,
    });

    return { geometry, material, seeds };
  }, [count]);

  useFrame((frame) => {
    const points = pointsRef.current;
    if (!points) return;

    const intensity = getIntensity();
    const visible = intensity > 0.02;
    points.visible = visible;
    if (!visible) {
      material.opacity = 0;
      return;
    }

    const time = frame.clock.elapsedTime;
    const surfaceY = liquidSurfaceY(0.78);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const color = geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < count; i += 1) {
      const angle = seeds[i * 4] ?? 0;
      const speed = seeds[i * 4 + 1] ?? 0.14;
      const spread = seeds[i * 4 + 2] ?? 0.5;
      const phase = seeds[i * 4 + 3] ?? 0;

      const life = (phase + time * speed) % 1;
      const lift = life * 0.95;
      const radius = (0.05 + life * 0.3) * spread;
      const wobble = Math.sin(life * 9 + angle * 3) * 0.05 * life;

      position.setXYZ(
        i,
        Math.cos(angle + life * 1.8) * radius + wobble,
        surfaceY + 0.05 + lift,
        Math.sin(angle + life * 1.8) * radius,
      );

      // Fade in over the first fifth of life, out over the last third.
      const fade = Math.min(1, life / 0.2) * (1 - Math.max(0, (life - 0.66) / 0.34));
      const shade = 0.82 * fade;
      color.setXYZ(i, shade, shade * 0.97, shade * 0.92);
    }

    position.needsUpdate = true;
    color.needsUpdate = true;
    material.opacity = intensity * 0.75;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} visible={false} />;
}
