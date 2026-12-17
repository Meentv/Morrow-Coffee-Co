# The Ritual — cinematic entrance & hero (Act I + Act II)

The signature opening is now a **film**, not a real-time 3D scene. The supplied
HappyWān clip already contains the whole story — the MORROW wordmark, the empty
cup, the water, the coffee, the stir, the milk and the finished latte — so one
asset drives the brand reveal, the loading beat, the ritual and the hero.

The film is supplied, not invented. There is exactly **one** `<video>` element
for the entire experience: it sits behind the app shell, the entrance reveals
it, and when the ritual ends its final frame _is_ the hero. No second video is
downloaded, mounted or played.

## Asset inventory

| File                                     | Format          | Resolution | Aspect | Duration | Audio | Transparency | Use                            |
| ---------------------------------------- | --------------- | ---------- | ------ | -------- | ----- | ------------ | ------------------------------ |
| `assets/source/morrow-ritual-master.mp4` | H.264 + AAC     | 854 × 480  | 16:9   | 25.04 s  | yes   | no           | source master, never published |
| `public/media/morrow-ritual.webm`        | VP9, no audio   | 854 × 480  | 16:9   | 25.04 s  | no    | no           | first choice (smallest)        |
| `public/media/morrow-ritual.mp4`         | H.264, no audio | 854 × 480  | 16:9   | 25.04 s  | no    | no           | Safari / older hardware        |
| `public/media/morrow-ritual-poster.webp` | WebP            | 854 × 480  | 16:9   | —        | —     | no           | poster / still hero (9 kB)     |
| `public/media/morrow-ritual-poster.jpg`  | JPEG            | 854 × 480  | 16:9   | —        | —     | no           | poster fallback                |

**Missing assets.** The brief anticipated separate logo-reveal, loading, network
transition, landscape, portrait and final-frame files. Only the single film was
supplied; it contains the brand reveal and the ritual in one continuous take.
There is **no portrait cut**. On phones the film is therefore presented as a
full-width cinema block at the top rather than a 9:16 crop: a 9:16 crop of this
master cuts the baked-in wordmark down to “MORRO”. The block keeps the wordmark,
cup and pour intact, and the copy sits beneath it on the same espresso ground.
No stock footage was substituted.

## The sequence

1. **Brand introduction** — the DOM wordmark rises out of the black void while
   the film loads. 1.7 s (1.4 s for the still card).
2. **Loading** — only shown if the film is not ready when the brand beat ends.
   It is an indeterminate line, never a fake percentage. Skip is available; the
   loader gives up after 12 s and reveals the poster-backed hero.
3. **Coffee ritual** — the black void lifts, the film plays once, muted and
   inline. A circular Skip control carries the film's progress ring; a pause /
   play control is beside it; the elapsed time is bottom-left.
4. **Homepage reveal** — 0.9 s before the end (or on `ended`) the overlay fades
   and the page fades in. The film's final frame stays as the hero.
5. **Normal site** — no trap, no scroll hijack; the page is fully interactive.

The entrance plays on **every full entry**, including a deep link, matching the
original direction. Client-side navigation does not replay it. It is not
persisted as “seen”.

## Playback rules

- `muted`, `playsInline`, `preload="auto"`, no `controls`, no audio track.
- Autoplay is attempted only after the brand beat. If the browser refuses it,
  the poster remains and the overlay offers **Play the ritual** or **Continue to
  the site** — never a dead screen or a broken frame.
- Skip and Escape both pause the film, seek to the final held frame and release
  the page. A skipped-before-metadata film seeks when `canplay` arrives.
- The film never loops; the hero is the final frame, not a replay.
- `prefers-reduced-motion` or `saveData`/2G: **no video element at all** — no
  download, no autoplay. The brand card is static and the poster is the hero.
- The poster is always under the video, so a failed or skipped film shows the
  finished cup.
- On unmount the film is muted and paused; the `<video>` event handlers are
  React-managed, so nothing survives the component.

## Performance

- Audio stripped; two codecs; ~1.3 MB (H.264) / ~0.74 MB (VP9) for 25 s.
- Only one source is fetched: the browser picks WebM or MP4 from the `<source>`
  list, never both.
- The poster (9 kB WebP) is the first paint; the film is not preloaded on other
  routes ahead of the entrance, and there is no second video below the fold.
- After the ritual the film is paused, so there is no offscreen decode to pause.
- The source master lives in `assets/source/` (never published); `public/` stays
  under the 1.5 MB guard in `scripts/check-public-size.mjs`.

## Accessibility

- The entrance is a labelled modal dialog: `aria-label="The Morrow coffee
ritual"`, focus moves into it, the shell behind is `inert` and scroll-locked.
- Skip has an explicit label: **“Skip cinematic introduction and go to
  homepage”**. Escape is documented in a screen-reader-only line.
- A pause/play control appears while the film plays (WCAG 2.2.2).
- The headline, supporting line and both CTAs are real HTML, never baked into
  the film. The `<h1>` is the only level-one heading.
- Reduced motion gets a still card and a still hero; the global CSS opt-out
  stops the wordmark and cue animations.
- Text sits on a directional espresso scrim (desktop) or a solid espresso
  ground (phones); the cream/gold palette clears WCAG AA on both.

## Files

| File                      | Role                                                      |
| ------------------------- | --------------------------------------------------------- |
| `media.ts`                | asset paths, timings, ring geometry, clock formatter      |
| `intro.store.ts`          | `playing → done` status shared by the shell and the hero  |
| `useCinematicSequence.ts` | the five-act state machine and all video events           |
| `CinematicVideoLayer.tsx` | the single video + poster layer (desktop / phone framing) |
| `CinematicIntro.tsx`      | brand card, loader, ritual chrome, blocked-autoplay card  |
| `CinematicStage.tsx`      | mounts the layer + intro at the app shell                 |
| `hero/CinematicHero.tsx`  | the homepage hero and its editable copy                   |

The 3D drink preview (`src/features/ritual/preview/DrinkPreview.tsx` and the
`Cup` / `Liquid` / `Steam` / `Studio` scene) is **unchanged** and still powers
the customiser and the closing chapter. Only the entrance and the scroll-built
hero were replaced.

## Re-encoding

```bash
SRC=assets/source/morrow-ritual-master.mp4
ffmpeg -y -i "$SRC" -an -c:v libx264 -profile:v main -crf 24 -preset slow \
  -pix_fmt yuv420p -movflags +faststart public/media/morrow-ritual.mp4
ffmpeg -y -i "$SRC" -an -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -cpu-used 2 \
  public/media/morrow-ritual.webm
ffmpeg -y -sseof -0.4 -i "$SRC" -frames:v 1 /tmp/poster.png
ffmpeg -y -i /tmp/poster.png -quality 82 public/media/morrow-ritual-poster.webp
ffmpeg -y -i /tmp/poster.png -q:v 4 public/media/morrow-ritual-poster.jpg
```

## Tuning knobs

| Want to change      | Edit                                              |
| ------------------- | ------------------------------------------------- |
| brand / static beat | `BRAND_BEAT_MS` / `STATIC_BEAT_MS` in `media.ts`  |
| reveal moment       | `REVEAL_LEAD_S` in `media.ts`                     |
| loading patience    | `LOAD_TIMEOUT_MS` in `media.ts`                   |
| phone film height   | `--cinematic-video-h` in `src/styles/globals.css` |
| hero copy / CTAs    | `hero/CinematicHero.tsx`                          |
| scrim strength      | the gradient classes in `hero/CinematicHero.tsx`  |
