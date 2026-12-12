import { getCeramicMaterial, getCupGeometry, getHandleGeometry } from "./geometry";

/**
 * The MORROW ceramic cup — the one object that appears in the entrance, the
 * hero, the customiser and the closing chapter. One geometry, one material,
 * shared across every scene in the app.
 */
export function Cup({ shadows = true }: { shadows?: boolean }) {
  const ceramic = getCeramicMaterial();

  return (
    <group>
      <mesh
        geometry={getCupGeometry()}
        material={ceramic}
        castShadow={shadows}
        receiveShadow={shadows}
      />
      <mesh geometry={getHandleGeometry()} material={ceramic} castShadow={shadows} />
    </group>
  );
}
