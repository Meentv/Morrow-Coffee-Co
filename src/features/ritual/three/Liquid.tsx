import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { LIQUID_DISC_RADIUS, liquidRadius, liquidSurfaceY } from "./geometry";

/**
 * The drink itself.
 *
 * In the ceramic cup only the surface is visible (the walls hide the volume),
 * so the cup build is a single disc — positioned at the current surface height
 * and scaled to the cup's inner taper so it never clips through the wall.
 * The glass build adds a body cylinder, because a tumbler shows you the side
 * of the drink too.
 *
 * The fragment shader handles everything else: colour evolution from hot
 * water → coffee → milky, a stirred swirl domain-warp, a crema ring, and the
 * latte-art heart that pours in during the milk stage.
 *
 * Deliberately NOT a fluid simulation — the brief asks for convincing liquid
 * without an expensive solver, and a scrubbable timeline needs every frame to
 * be a pure function of progress anyway.
 */

export type LiquidState = {
  fill: number;
  coffeeMix: number;
  milkMix: number;
  art: number;
  swirl: number;
};

export type LiquidVessel = "cup" | "glass";

const SURFACE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SURFACE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uCoffee;
  uniform float uMilk;
  uniform float uArt;
  uniform float uSwirl;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv - 0.5;
    float r = length(uv) * 2.0;

    // Stirring rotates the whole domain faster near the middle — the classic
    // spoon vortex, decaying on its own as the swirl uniform settles.
    float angle = uSwirl * (1.25 - r) * 2.4 + uTime * 0.06;
    float s = sin(angle);
    float c = cos(angle);
    vec2 spun = mat2(c, -s, s, c) * uv;
    float grain = fbm(spun * 6.5 + uTime * 0.05);

    vec3 water = vec3(0.78, 0.73, 0.64);
    vec3 coffee = vec3(0.155, 0.082, 0.048);
    vec3 milky = vec3(0.79, 0.67, 0.53);

    vec3 col = mix(water, coffee, uCoffee);
    col = mix(col, milky, uMilk * 0.88);
    col *= 0.9 + 0.18 * grain;

    // Crema ring: darker band hugging the wall once coffee is in.
    float ring = smoothstep(0.7, 0.99, r) * uCoffee * (1.0 - uMilk * 0.55);
    col = mix(col, col * 0.68, ring);

    // Latte-art heart, wobbled slightly so it reads as poured, not printed.
    vec2 h = uv * 3.4;
    float field = pow(h.x * h.x + h.y * h.y - 1.0, 3.0) - h.x * h.x * pow(h.y, 3.0);
    float heart = 1.0 - smoothstep(-0.04, 0.12, field);
    heart *= 0.86 + 0.14 * noise(h * 3.5 + uTime * 0.2);
    vec3 foam = vec3(0.94, 0.9, 0.83);
    col = mix(col, foam, heart * uArt * (1.0 - smoothstep(0.82, 1.0, r)));

    // One soft studio highlight so the surface reads as liquid, not paint.
    float highlight = smoothstep(0.32, 0.0, length(uv - vec2(-0.15, 0.13)));
    col += highlight * 0.09;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/* Glass geometry: floor and depth of the tumbler's interior. */
const GLASS_FLOOR_Y = 0.055;
const GLASS_DEPTH = 0.5;
const GLASS_DISC_RADIUS = 0.25;

function glassSurfaceY(fill: number): number {
  return GLASS_FLOOR_Y + GLASS_DEPTH * Math.max(0, Math.min(1, fill));
}

function glassRadius(fill: number): number {
  const clamped = Math.max(0, Math.min(1, fill));
  return 0.222 + 0.026 * clamped;
}

const WATER_COLOR = new THREE.Color("#c7bba6");
const COFFEE_COLOR = new THREE.Color("#2a1810");
const MILKY_COLOR = new THREE.Color("#c9ab8b");

export function Liquid({
  getState,
  vessel = "cup",
  shadows = true,
}: {
  /** Called every frame — the ritual passes the timeline, previews pass a preset. */
  getState: () => LiquidState;
  vessel?: LiquidVessel;
  shadows?: boolean;
}) {
  const discRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uCoffee: { value: 0 },
        uMilk: { value: 0 },
        uArt: { value: 0 },
        uSwirl: { value: 0 },
      },
      transparent: false,
      depthWrite: true,
    });
  }, []);

  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: WATER_COLOR.clone(),
        roughness: 0.5,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useFrame((frame) => {
    const state = getState();
    const visible = state.fill > 0.012;

    const disc = discRef.current;
    if (disc) {
      disc.visible = visible;
      if (visible) {
        const surfaceY =
          vessel === "glass" ? glassSurfaceY(state.fill) : liquidSurfaceY(state.fill);
        const radius =
          vessel === "glass" ? glassRadius(state.fill) : liquidRadius(state.fill);
        const baseRadius = vessel === "glass" ? GLASS_DISC_RADIUS : LIQUID_DISC_RADIUS;

        disc.position.y = surfaceY;
        const scale = radius / baseRadius;
        disc.scale.set(scale, scale, 1);

        material.uniforms.uTime!.value = frame.clock.elapsedTime;
        material.uniforms.uCoffee!.value = state.coffeeMix;
        material.uniforms.uMilk!.value = state.milkMix;
        material.uniforms.uArt!.value = state.art;
        material.uniforms.uSwirl!.value = state.swirl;
      }
    }

    const body = bodyRef.current;
    if (body) {
      body.visible = visible && vessel === "glass";
      if (body.visible) {
        const height = GLASS_DEPTH * state.fill;
        body.position.y = GLASS_FLOOR_Y + height / 2;
        const radius = glassRadius(state.fill);
        body.scale.set(radius, height, radius);
        bodyMaterial.color
          .copy(WATER_COLOR)
          .lerp(COFFEE_COLOR, state.coffeeMix)
          .lerp(MILKY_COLOR, state.milkMix * 0.88);
      }
    }
  });

  return (
    <group>
      <mesh
        ref={discRef}
        rotation={[-Math.PI / 2, 0, 0]}
        material={material}
        receiveShadow={shadows}
        visible={false}
      >
        <circleGeometry args={[vessel === "glass" ? GLASS_DISC_RADIUS : LIQUID_DISC_RADIUS, 64]} />
      </mesh>
      {vessel === "glass" ? (
        <mesh ref={bodyRef} material={bodyMaterial} visible={false}>
          {/* Unit cylinder tapered 1 → 0.9, scaled per frame to the fill. */}
          <cylinderGeometry args={[1, 0.9, 1, 40, 1, true]} />
        </mesh>
      ) : null}
    </group>
  );
}
