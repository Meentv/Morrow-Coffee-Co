/**
 * The supplied MORROW film, as the browser receives it.
 *
 * The master (assets/source/morrow-ritual-master.mp4, 854×480, 25.04 s) is
 * re-encoded twice without its audio track: VP9/WebM first (smaller), H.264
 * second (Safari and older hardware). Both are ~1 MB, so the film can be the
 * first thing a visitor sees without becoming the whole page weight.
 *
 * The poster is the final held frame — the finished cup — so the hero after
 * the ritual is the same image as the film's last moment, not a stand-in.
 */
export const CINEMATIC_MEDIA = {
  webm: "/media/morrow-ritual.webm",
  mp4: "/media/morrow-ritual.mp4",
  posterWebp: "/media/morrow-ritual-poster.webp",
  posterJpg: "/media/morrow-ritual-poster.jpg",
  width: 854,
  height: 480,
  durationHintSeconds: 25.04,
} as const;

/** Time the brand card holds before the film (motion allowed). */
export const BRAND_BEAT_MS = 1700;

/** Shorter hold for the still card — nothing is moving, so don't linger. */
export const STATIC_BEAT_MS = 1400;

/** Give up waiting for the film after this long; the poster is the fallback. */
export const LOAD_TIMEOUT_MS = 12_000;

/** Reveal the homepage just before the film's final held frame. */
export const REVEAL_LEAD_S = 0.9;

/** Overlay fade-out; also how long the intro stays mounted after dismissal. */
export const CLOSE_FADE_MS = 700;

/** The skip control's progress ring geometry. */
export const SKIP_RING_RADIUS = 28;
export const SKIP_RING_CIRCUMFERENCE = 2 * Math.PI * SKIP_RING_RADIUS;

/** `m:ss`, for the ritual's elapsed-time caption. */
export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}
