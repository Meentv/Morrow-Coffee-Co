import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { getSoftDotTexture } from "./geometry";
import { smoothstep } from "../timeline";

/**
 * The connection network of Act I — nodes on an expanding shell, joined by
 * lines to their near neighbours, blooming out of the cup the moment the bean
 * lands.
 *
 * This is a visual metaphor for connection and discovery. It deliberately
 * measures nothing: there is no ping, no latency, no signal — just geometry
 * spreading from a cup.
 */
export function Network({
  getPhase,
  nodeCount = 64,
}: {
  /**
   * 0–1 bloom amount from the intro timeline. Peaks mid-intro and dissolves
   * before the camera dives into the cup.
   */
  getPhase: () => number;
  nodeCount?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const { geometry, material } = useMemo(() => {
    // Fibonacci sphere: even distribution without any math library.
    const points: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i += 1) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      points.push(new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius));
    }

    // Connect every pair closer than the threshold; cap keeps line count sane.
    const pairs: [THREE.Vector3, THREE.Vector3][] = [];
    const threshold = 0.62;
    for (let i = 0; i < points.length && pairs.length < 140; i += 1) {
      for (let j = i + 1; j < points.length && pairs.length < 140; j += 1) {
        const a = points[i]!;
        const b = points[j]!;
        if (a.distanceTo(b) < threshold) pairs.push([a, b]);
      }
    }

    const linePositions = new Float32Array(pairs.length * 6);
    pairs.forEach(([a, b], index) => {
      linePositions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));

    const nodePositions = new Float32Array(points.length * 3);
    points.forEach((point, index) => {
      nodePositions.set([point.x, point.y, point.z], index * 3);
    });
    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));

    // Two draw calls for the whole effect: edges as LineSegments, nodes as a
    // Points cloud sharing the same shell.
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color("#b88a55"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    return { geometry: { lines: lineGeometry, nodes: nodeGeometry }, material };
  }, [nodeCount]);

  const nodeMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.05,
        map: getSoftDotTexture(),
        color: new THREE.Color("#e8d8bd"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const phase = getPhase();
    const visible = phase > 0.01;
    group.visible = visible;
    if (!visible) {
      material.opacity = 0;
      nodeMaterial.opacity = 0;
      return;
    }

    const bloom = smoothstep(0, 1, phase);
    const scale = 0.35 + bloom * 1.15;
    group.scale.set(scale, scale, scale);
    // Ease out at the edges of the bloom so it breathes rather than blinks.
    const envelope = Math.sin(Math.min(1, phase) * Math.PI);
    material.opacity = envelope * 0.75;
    nodeMaterial.opacity = envelope * 0.9;
    group.rotation.y = phase * 0.6;
  });

  return (
    <group ref={groupRef} visible={false}>
      <lineSegments geometry={geometry.lines} material={material} />
      <points geometry={geometry.nodes} material={nodeMaterial} />
    </group>
  );
}
