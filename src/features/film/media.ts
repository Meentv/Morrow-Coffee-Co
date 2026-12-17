/**
 * The supplied MORROW film, as the browser receives it.
 *
 * One film, one file pair: the whole 25-second take — the wordmark, the pour,
 * the stir, the milk and the finished cup — re-encoded from
 * `assets/source/morrow-ritual-master.mp4` with the audio track stripped
 * (VP9 ~0.75 MB, H.264 ~0.85 MB). Its first stretch is the begin screen and the
 * rest is the homepage hero; nothing else on the site loads a video.
 *
 * `poster` is the film's final held frame, so the homepage hero is literally
 * the image the film stops on — the finished latte — and a visitor who prefers
 * reduced motion sees that still without any video at all.
 */
export const FILM = {
  webm: "/media/film.webm",
  mp4: "/media/film.mp4",
  posterWebp: "/media/film-poster.webp",
  posterJpg: "/media/film-poster.jpg",
  width: 854,
  height: 480,
  /** Where the MORROW title card ends and the hero picks the film up: the pour. */
  heroStartAt: 3.2,
} as const;

/** The begin screen's fade-out; also how long it stays mounted afterwards. */
export const OPENING_FADE_MS = 700;
