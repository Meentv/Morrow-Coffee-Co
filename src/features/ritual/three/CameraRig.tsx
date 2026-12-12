import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

import { sampleCamera, type Composition } from "../camera";

/**
 * Drives the camera from the ritual timeline every frame.
 *
 * Composition (landscape vs portrait) is read from the viewport each frame
 * rather than held in React state — rotating a phone re-frames the shot on
 * the next frame with no re-render and no stale layout.
 *
 * A very small breathing drift keeps held frames (the pause, the reveal)
 * from feeling like a frozen render. It is scaled to ~1cm in world units and
 * is invisible in the composition, but it stops the image reading as a still.
 */
export function CameraRig({ getProgress }: { getProgress: () => number }) {
  const lookTarget = useRef(new THREE.Vector3(0, 0.3, 0));

  useFrame(({ camera, clock }) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    const progress = getProgress();
    const composition: Composition = window.innerWidth < 820 ? "portrait" : "landscape";
    const pose = sampleCamera(progress, composition);

    const time = clock.elapsedTime;
    const drift = 0.014;
    camera.position.set(
      pose.position[0] + Math.sin(time * 0.45) * drift,
      pose.position[1] + Math.sin(time * 0.31 + 1.7) * drift * 0.6,
      pose.position[2],
    );
    lookTarget.current.set(pose.target[0], pose.target[1], pose.target[2]);
    camera.lookAt(lookTarget.current);

    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
