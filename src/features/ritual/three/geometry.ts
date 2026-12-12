/**
 * Procedural geometry for the ritual scene.
 *
 * Everything is generated in code — there are no model files to download, no
 * texture requests, and nothing that can404 at runtime. That is a deliberate
 * performance choice: the entire visual identity of the hero costs one lazy
 * JS chunk and zero asset fetches.
 *
 * Dimensions (world units): the cup is ~1.0 wide including the handle and
 * 0.43 tall. Camera distances in camera.ts are tuned against these numbers.
 */

import * as THREE from "three";

/* ---------- The MORROW cup ---------- */

/**
 * Cross-section of the cup, spun with LatheGeometry: outer wall up from the
 * base, rounded rim, inner wall back down to the floor of the cup. Ordering
 * (bottom → rim → down) is what gives the solid correct outward normals.
 */
const CUP_PROFILE: readonly [number, number][] = [
  [0.0, 0.014],
  [0.2, 0.014],
  [0.3, 0.008],
  [0.335, 0.0],
  [0.35, 0.02],
  [0.37, 0.06],
  [0.41, 0.15],
  [0.44, 0.24],
  [0.475, 0.36],
  [0.5, 0.42],
  [0.497, 0.428],
  [0.487, 0.431],
  [0.476, 0.425],
  [0.46, 0.4],
  [0.43, 0.3],
  [0.39, 0.16],
  [0.36, 0.07],
  [0.34, 0.05],
  [0.3, 0.045],
  [0.18, 0.045],
  [0.0, 0.045],
];

let cupGeometry: THREE.LatheGeometry | null = null;

export function getCupGeometry(): THREE.LatheGeometry {
  if (!cupGeometry) {
    cupGeometry = new THREE.LatheGeometry(
      CUP_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
      72,
    );
  }
  return cupGeometry;
}

/**
 * The handle: a tube swept along a hand-placed curve whose endpoints are
 * *inside* the wall, so both joints are buried in the ceramic instead of
 * floating beside it.
 */
let handleGeometry: THREE.TubeGeometry | null = null;

export function getHandleGeometry(): THREE.TubeGeometry {
  if (!handleGeometry) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, 0.12, 0),
      new THREE.Vector3(0.55, 0.13, 0),
      new THREE.Vector3(0.63, 0.24, 0),
      new THREE.Vector3(0.56, 0.35, 0),
      new THREE.Vector3(0.44, 0.365, 0),
    ]);
    handleGeometry = new THREE.TubeGeometry(curve, 40, 0.031, 14, false);
  }
  return handleGeometry;
}

/* ---------- Liquid surface helpers ---------- */

/** Inner floor of the cup — where a full disc of liquid would sit. */
export const INNER_FLOOR_Y = 0.05;
/** Distance from the floor to the inner rim. */
export const INNER_DEPTH = 0.35;

/** Height of the liquid surface for a fill fraction in [0, 1]. */
export function liquidSurfaceY(fill: number): number {
  return INNER_FLOOR_Y + INNER_DEPTH * Math.max(0, Math.min(1, fill));
}

/**
 * Radius of the liquid disc at a given fill — follows the cup's inner taper
 * so the disc never pokes through the wall when the cup is nearly empty.
 */
export function liquidRadius(fill: number): number {
  return 0.34 + 0.12 * Math.max(0, Math.min(1, fill));
}

/** The disc geometry is authored at the widest inner radius and scaled down. */
export const LIQUID_DISC_RADIUS = 0.46;

/* ---------- Coffee bean ---------- */

let beanGeometry: THREE.SphereGeometry | null = null;

/**
 * A coffee bean: an ellipsoid pinched along a groove on each flat face.
 *
 * Built by displacing a sphere — the crease is a gaussian falloff on the
 * z axis around y = 0, applied only where the surface faces ±z (the bean's
 * flat sides). Cheap, smooth-shaded, and recognisable at the sizes it is
 * actually seen at (a few hundred pixels, briefly).
 */
export function getBeanGeometry(): THREE.SphereGeometry {
  if (!beanGeometry) {
    const geometry = new THREE.SphereGeometry(1, 40, 28);
    const position = geometry.getAttribute("position");
    const vertex = new THREE.Vector3();

    for (let i = 0; i < position.count; i += 1) {
      vertex.fromBufferAttribute(position, i);

      // Ellipsoid: long on x, plump on y, flattened on z.
      vertex.x *= 0.115;
      vertex.y *= 0.082;
      vertex.z *= 0.062;

      // Groove down the middle of each flat face.
      const face = Math.abs(vertex.z) / 0.062;
      const groove = Math.exp(-Math.pow(vertex.y / 0.024, 2)) * Math.min(1, face * 1.4);
      vertex.z *= 1 - 0.62 * groove;

      position.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }

    geometry.computeVertexNormals();
    beanGeometry = geometry;
  }
  return beanGeometry;
}

/* ---------- Shared textures ---------- */

let softDotTexture: THREE.CanvasTexture | null | undefined;

/**
 * A soft radial dot, drawn once on a canvas. Used by the steam particles and
 * the intro network nodes. Returns null when no 2D context is available
 * (jsdom) — callers fall back to the default square point sprite, which is
 * only ever visible in environments where nothing renders anyway.
 */
export function getSoftDotTexture(): THREE.CanvasTexture | null {
  if (softDotTexture !== undefined) return softDotTexture;

  if (typeof document === "undefined") {
    softDotTexture = null;
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) {
    softDotTexture = null;
    return null;
  }

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.55)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);

  softDotTexture = new THREE.CanvasTexture(canvas);
  return softDotTexture;
}

/* ---------- Shared materials ---------- */

let ceramicMaterial: THREE.MeshPhysicalMaterial | null = null;

/** The cup's glazed ceramic — ivory with a soft clearcoat sheen. */
export function getCeramicMaterial(): THREE.MeshPhysicalMaterial {
  if (!ceramicMaterial) {
    ceramicMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e9ddc9"),
      roughness: 0.36,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32,
      sheen: 0.25,
      sheenColor: new THREE.Color("#f6f0e7"),
    });
  }
  return ceramicMaterial;
}

let spoonMaterial: THREE.MeshStandardMaterial | null = null;

export function getSpoonMaterial(): THREE.MeshStandardMaterial {
  if (!spoonMaterial) {
    spoonMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#cfc8bd"),
      roughness: 0.24,
      metalness: 0.92,
    });
  }
  return spoonMaterial;
}

/** Dispose every cached material — used by tests and hot teardown. */
export function disposeSharedAssets(): void {
  cupGeometry?.dispose();
  handleGeometry?.dispose();
  beanGeometry?.dispose();
  softDotTexture?.dispose();
  ceramicMaterial?.dispose();
  spoonMaterial?.dispose();
  cupGeometry = null;
  handleGeometry = null;
  beanGeometry = null;
  softDotTexture = undefined;
  ceramicMaterial = null;
  spoonMaterial = null;
}
