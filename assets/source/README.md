# Source masters — NOT SERVED, and not in the build

Files here are the originals supplied by the business. They are **never
published**: `public/` is copied verbatim into `dist/` at build time, so a master
kept there would be deployed and downloadable even though nothing references it.
That is not hypothetical — it happened, and `scripts/check-public-size.mjs` now
fails the build if it happens again.

- `morrow-ritual-master.mp4` — **the current film** (854 × 480, 24 fps,
  25.04 s, H.264 + AAC, 7.9 MB). It is the source for the web encodes in
  `public/media/`: the MORROW wordmark, the pour, the stir and the finished cup
  in one continuous take. Its audio is stripped for delivery. See
  [`docs/CINEMATIC_RITUAL.md`](../docs/CINEMATIC_RITUAL.md) for the encode
  commands and the asset inventory.
- `873909502718799330.mov` — the previous hero footage master (736 × 414,
  30 fps, 25.65 s, 2.55 MB). It is the same ritual at a lower resolution and is
  kept as the original supplied asset. It is not referenced by the build.

If the film is ever replaced, drop the new master here — never in `public/`.
