# Source masters — NOT SERVED, and not in the build

Files here are the originals supplied by the business. They are **never
published**: `public/` is copied verbatim into `dist/` at build time, so a master
kept there would be deployed and downloadable even though nothing references it.
That is not hypothetical — it happened, and `scripts/check-public-size.mjs` now
fails the build if it happens again.

**Only the first file is used by the current site, and only through its encodes.**
`public/media/` holds two audio-stripped cuts of it — the 2.9 s wordmark opening and
the 15.4 s pour-to-latte hero — plus their poster frames. The master itself is never
published.

- `morrow-ritual-master.mp4` — the film (854 × 480, 24 fps, 25.04 s, H.264 + AAC,
  7.9 MB): the MORROW wordmark, the pour, the stir and the finished cup in one
  continuous take.
- `873909502718799330.mov` — the previous hero footage master (736 × 414,
  30 fps, 25.65 s, 2.55 MB), the same ritual at a lower resolution.

If the film is ever used again, encode it and put the web files in `public/media/`
— never the master.
