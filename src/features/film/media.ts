/**
 * The supplied MORROW film, cut into the two moments the site actually uses.
 *
 * Both clips are re-encoded from `assets/source/morrow-ritual-master.mp4`
 * (854 × 480, 24 fps) with the audio track stripped, so neither is more than
 * ~0.55 MB and neither can start playing sound a visitor did not ask for:
 *
 *  - `opening` — 0.0–2.9 s: the film's own title card, the wordmark on black.
 *  - `hero`    — 9.2–24.6 s: water and coffee into the cup, the stir, the milk,
 *                ending on the finished latte. It plays once and holds there.
 *
 * Each poster is a frame from its clip, so a visitor who asked for reduced
 * motion — or whose browser refuses to autoplay — sees the same image the film
 * rests on rather than a black rectangle.
 */
export const FILM = {
  opening: {
    webm: "/media/opening.webm",
    mp4: "/media/opening.mp4",
    posterWebp: "/media/opening-poster.webp",
    posterJpg: "/media/opening-poster.jpg",
    width: 854,
    height: 480,
  },
  hero: {
    webm: "/media/hero.webm",
    mp4: "/media/hero.mp4",
    posterWebp: "/media/hero-poster.webp",
    posterJpg: "/media/hero-poster.jpg",
    width: 854,
    height: 480,
  },
} as const;

/** How long the opening holds before it starts fading (motion allowed). */
export const OPENING_HOLD_MS = 2600;

/** The opening's fade-out; also how long it stays mounted afterwards. */
export const OPENING_FADE_MS = 700;

/**
 * `sessionStorage` key: the opening is a first-impression, not a toll gate.
 * One full entry per browser session sees it; client-side navigation and
 * later reloads go straight to the page.
 */
export const OPENING_SESSION_KEY = "morrow:opening-seen";
