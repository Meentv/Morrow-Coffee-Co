/**
 * Capability probes for the 3D experience.
 *
 * Three gates decide whether a visitor gets the real-time ritual:
 *
 *  1. `prefers-reduced-motion` — the ritual is motion; we honour the request
 *     with a static, fully-composed hero instead of animating around it.
 *  2. WebGL support — probed once, cached. jsdom, locked-down browsers and
 *     some remote-desktop setups all fail this, including the test
 *     environment, where the probe correctly reports `false`.
 *  3. Network intent — `saveData` / 2G visitors get the static hero rather
 *     than a several-hundred-kilobyte3D chunk (same rule the old video hero
 *     applied to the clip).
 *
 * The fallback is always a complete, readable hero. It never claims to be the
 * real-time experience; the copy is identical, the 3D simply isn't there.
 */

let webglSupport: boolean | null = null;

export function supportsWebGL(): boolean {
  if (webglSupport !== null) return webglSupport;
  if (typeof document === "undefined") {
    webglSupport = false;
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    webglSupport = gl !== null;
    if (gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** Test seam — lets a test assert both branches without a real GPU. */
export function __setWebGLSupportForTests(value: boolean | null): void {
  webglSupport = value;
}

/** Explicit data-saver or a very slow connection: no3D chunk, no surprise bill. */
export function shouldSkipHeavyMedia(): boolean {
  if (typeof navigator === "undefined") return false;
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  return connection.effectiveType === "slow-2g" || connection.effectiveType === "2g";
}

export type QualityProfile = {
  /** Device-pixel-ratio ceiling for the canvas. */
  maxDpr: number;
  /** Steam particle count. */
  steamParticles: number;
  /** Intro network node count. */
  networkNodes: number;
  /** Shadow map size (power of two). */
  shadowMapSize: number;
};

/**
 * One profile per device class. Phones render at a lower ceiling and with
 * fewer particles; everything else gets the full composition. The scene is
 * small enough that this is about thermals and battery, not about being able
 * to draw it at all.
 */
export function qualityProfile(): QualityProfile {
  if (typeof window === "undefined") {
    return { maxDpr: 1.5, steamParticles: 80, networkNodes: 56, shadowMapSize: 1024 };
  }
  const narrow = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  if (narrow) {
    return { maxDpr: 1.5, steamParticles: 44, networkNodes: 40, shadowMapSize: 512 };
  }
  return { maxDpr: 1.75, steamParticles: 90, networkNodes: 64, shadowMapSize: 1024 };
}
