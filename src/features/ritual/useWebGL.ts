/**
 * WebGL capability probe for the 3D drink preview.
 *
 * The preview is an enhancement, never the only way to see a drink: the
 * product photograph is always underneath it. The probe is cached once per
 * page, and jsdom correctly reports `false`.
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
