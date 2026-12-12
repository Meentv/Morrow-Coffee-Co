import { getBeanGeometry } from "./geometry";

/**
 * The coffee seed of Act I. The geometry carries the crease; everything else
 * (path, tumble, landing) is driven by the intro timeline in IntroScene.
 */
export function Bean() {
  return (
    <mesh geometry={getBeanGeometry()} castShadow>
      <meshStandardMaterial color="#3a2318" roughness={0.55} metalness={0.05} />
    </mesh>
  );
}
