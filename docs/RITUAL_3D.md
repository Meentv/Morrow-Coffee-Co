# The Ritual — 3D entrance & hero (Act I + Act II)

The two acts live under `src/features/ritual/`. One rule governs everything:
**`timeline.ts` is the single source of truth** — scenes never invent their
own keyframe numbers.

## Files

| File                       | Role                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `timeline.ts`              | 8 stages, auto-play end, `ritualSceneState(progress)` (fill, mixes, pours, spoon, steam, reveal)                                |
| `camera.ts`                | `sampleCamera` / `sampleIntroCamera` — keyframed camera paths                                                                   |
| `stores.ts`                | entrance status (`idle → playing → done`), scroll progress                                                                      |
| `useWebGL.ts`              | capability probe (jsdom ⇒ false), data-saver/heavy-media rules, quality profile                                                 |
| `introTimeline.ts`         | 6400 ms entrance timeline                                                                                                       |
| `intro/RitualIntro.tsx`    | Act I overlay: wordmark draw, line, bean→cup, particle network, Skip·Enter                                                      |
| `hero/RitualHero.tsx`      | Act II: sticky scrub section, auto-play, stage rail, headline reveal, skip                                                      |
| `preview/DrinkPreview.tsx` | photo-first preview with lazy canvas mount (used by menu/customiser/final chapter)                                              |
| `three/*`                  | geometry, Cup, Bean, Liquid, Pour, Spoon, Steam, Network, Studio (lighting/env), CameraRig, RitualScene, IntroScene, DrinkScene |

## The contracts

### Act I — entrance (plays on every entry)

- 6400 ms: wordmark stroke-draw → _A MOMENT BEFORE EVERYTHING BEGINS._ →
  photorealistic bean arcs into the ceramic cup → particle network (warm
  points, **not** a connectivity graph) → dive into the hero.
- Visible **Skip · Enter** control; Escape dismisses; focus lands on
  `#main-content`; `Header/main/Footer` are `inert` while it plays; body
  scroll is locked.
- Reduced-motion / no-WebGL / data-saver: a static card (no animation) with
  the same line and a 3400 ms auto-dismiss.
- Preference persists (`morrow-intro`) — returning visitors can skip fast,
  but the entrance is never removed from the page.

### Act II — scroll-built coffee

- Section height: **520 svh mobile / 460 svh desktop**, content sticky.
- `progress = max(autoPlay, scroll)` — auto-play eases 0 → **0.22**
  (`AUTO_PLAY_END`) only after the entrance reports `done`, then
  _SCROLL TO CREATE YOUR MOMENT_ invites the hand-off. Native scroll only:
  **no hijacking, no wheel interception.**
- Stage rail (desktop) / 8-dot rail (mobile) doubles as skip: clicking a stage
  scrolls to its position. Headline + CTAs are in the DOM from the start
  (screen readers always see them) but visually hidden until p ≥ 0.945.
- Reduced motion / no WebGL / offscreen tab: `StillHero` — the supplied
  coffee-hero photo with scrim, headline always visible. Honest fallback, no
  fake video.
- `frameloop="always"` only while in view and the tab is visible; geometry,
  materials and textures are module singletons.

### Quality & mobile

- WebGL probe fails (jsdom, old devices) ⇒ photo fallback everywhere; the
  quality profile scales DPR/particle counts down on low-memory devices.
- three.js ships in its own lazy chunk (`Studio-*.js`); it is never parsed
  unless a canvas actually mounts.

## Tuning knobs (the usual edits)

| Want to change          | Edit                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| stage timings           | `RITUAL_STAGES[].from` in `timeline.ts` (tests pin order + monotonicity)                                                                    |
| how long auto-play runs | `AUTO_PLAY_END` (tests pin it inside the first quarter)                                                                                     |
| fill/mix/pour behaviour | `ritualSceneState()` in `timeline.ts` (piecewise ramps — see the comment; do not "simplify" back to `Math.max`, that bug is in git history) |
| entrance duration       | `introTimeline.ts` (keep ≥ the static-card 3400 ms)                                                                                         |
| hero scroll length      | `RitualHero` section class `520svh` / `460svh`                                                                                              |
| cup look per menu item  | `DrinkScene` `PRESETS` keyed by `DrinkPresentation`                                                                                         |

## Verification

`src/features/ritual/timeline.test.ts` (14 tests) pins: stage order and
boundaries, auto-play window, clamps, scene-state monotonicity, pour windows,
spoon choreography, and no-NaN guarantees. The hero/intro DOM behaviour is
covered by `app.smoke.test.tsx` (still-hero path in jsdom). The WebGL paths
themselves **have not been visually verified** — no browser in the build
environment; see `docs/REDESIGN_REPORT.md` §3 limitations.
