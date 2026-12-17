/**
 * Network-intent probes for media.
 *
 * `saveData` is an explicit request ("don't spend my data"), and `2g`/`slow-2g`
 * mean a film would take longer to arrive than most people will wait. Both are
 * advisory and absent in many browsers, so the check is deliberately
 * conservative: only an explicit "no" skips the video.
 */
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
