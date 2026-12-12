# Source masters — NOT SERVED, and not in the build

Files here are the originals supplied by the business. They are **never
published**: `public/` is copied verbatim into `dist/` at build time, so a master
kept there would be deployed and downloadable even though nothing references it.
That is not hypothetical — it happened, and `scripts/check-public-size.mjs` now
fails the build if it happens again.

- `873909502718799330.mov` — the hero footage master supplied by the business
  (2.55 MB, 736×414, 25.65 s). It powered the old video hero; the site's hero
  is a real-time3D scene now, so nothing is encoded from it. Kept as the
  original supplied asset — never published, never referenced by the build.

> The previous 1664×1248 master has been removed from the repo; it is no longer
> referenced by any encode.

If the video hero ever returns, drop new masters here — never in `public/`.
