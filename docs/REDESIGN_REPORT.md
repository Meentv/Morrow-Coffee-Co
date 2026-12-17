# MORROW — The Ritual, Reimagined · Redesign Report

**Branch:** `arena/88dbfcee-morrow-coffee-co` · **Base:** `236e0baa` (main) ·
**Status:** complete, awaiting owner review · **Do not merge without approval.**

This is the full delivery report for the redesign: creative direction, product
decisions, engineering notes, and the verification record. Every number below
comes from a command that actually ran in the build environment.

---

## 1. Creative report

### Concept — "The Ritual, Reimagined"

The site now treats coffee as a sequence of small, deliberate acts rather than
a catalogue with a banner. Two acts carry the idea:

- **Act I — the entrance.** On every entry (no query-string bypass), the
  wordmark draws, the line _A MOMENT BEFORE EVERYTHING BEGINS._ sets, and a
  photorealistic bean crosses into a ceramic cup through a particle field —
  explicitly a "connection, not measurement" network, warm gold points on
  espresso — then dives seamlessly into Act II. A visible **Skip · Enter**
  control is always present; Escape works; focus returns to `#main-content`;
  the preference persists so a returning visitor isn't trapped, but the
  entrance is never silently removed.
- **Act II — the scroll-built cup.** A real-time 3D coffee being made in eight
  stages (cup → water → coffee → spoon stir → milk/latte art → steam finish →
  pause → reveal). Hybrid model: it auto-plays to 22% progress, then hands
  over to _SCROLL TO CREATE YOUR MOMENT_ with a stage rail and progress bar.
  No scroll hijacking — native scroll only, sticky section, skippable via the
  stage rail and a skip control. The reveal lands the headline
  **SOME MOMENTS ARE MADE TO BE SAVOURED.** with EXPLORE THE MENU / OUR STORY.

### Visual references studied (and what was taken)

| Reference                               | Studied for                                                                                          | Taken                                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stereoscope Coffee** (OlssønBarbieri) | philosophy-first e-commerce, products centre stage, 3D tactility, card systems                       | a philosophy chapter _before_ any selling; the cup reused as the 3D symbol; status-stamped cards                                               |
| **MotionSites**                         | dark canvases, oversized display type against small utilitarian chrome, motion reserved for feedback | espresso-dark Acts I–II vs. warm paper body; oversized Fraunces display with restrained UI type; animation only for reveals/hover/scroll-scrub |
| **Blue Bottle**                         | "less is more", negative space, layered product pages (options first), profile-per-listing           | detail pages open with options/price then story; category-first browsing; editorial restraint in copy                                          |
| **Onyx Coffee Lab**                     | colour-as-language, "Find My Roast" discovery tools, transparency, educational content               | _Your Next Cup_ guided discovery; the journal as brewing education; radical honesty about what is NOT published (allergens, roast data)        |
| **Coffee-tech / café trends**           | warm organic palettes, full-bleed photography, story layouts, seasonal modules, sticky CTAs          | warm espresso/cream/gold palette; gallery chapters; Seasonal Drops band; sticky header with persistent order CTA                               |

Nothing was copied: no layout, no copy, no branding from any reference appears
in this repository.

### Homepage chapters (the brief's 1–7)

1. **Philosophy** — _Good things take a little more care._ (principles + facts strip)
2. **Menu** — _Find your moment._ (featured grid + links to full menu & concepts)
3. **Customiser** — _Make it yours._ (live3D cup, honest option notes)
4. **Shop** — _From bean to bag._ (retory grid + shop link)
5. **Atmosphere** — _There's more to a good cup._ (gallery + kitchen promo + kind words)
6. **Journal** — _Notes from the counter._ (three latest entries)
7. **Final ritual** — _Until the next cup._ (the hero's cup returns; newsletter; dark finale flowing into the footer)

### What was removed

- The **video hero**, `public/media/` encodes, and `docs/VIDEO_SETUP.md`
  (prohibited by the brief; the entrance is the only hero media now).
- The video hero's test, its size-check allowance, and every reference.
- The old homepage's duplicated sections (folded into the chapters above).

---

## 2. Product report

### Menu truth split (the core rule)

|           | Verified                              | Proposed                                |
| --------- | ------------------------------------- | --------------------------------------- |
| Type      | `MenuItem`                            | `ProposedItem`                          |
| Price     | integer cents                         | **always `null`**                       |
| Status    | `"verified"`                          | `"proposed"`                            |
| Orderable | yes (cart only accepts `Purchasable`) | **no** — concept sheet only             |
| Where     | `src/data/menu.ts` (12 items)         | `src/data/menuProposed.ts` (8 concepts) |

- Concepts render with a dashed card, a PROPOSED stamp on every photo, an
  explicit notice band, and "Price on approval — not for sale" on the detail
  page. No add button exists in their DOM (asserted in tests).
- A tripwire suite (`truthSplit.test.ts`) fails the build if anyone activates
  a concept by giving it a price or drops the status field.

### Seasonal Drops

`src/data/seasonal.ts` is a single documented switch. It gates the seasonal
band and the seasonal concept family. It **never** touches verified products —
the catalogue is static truth (asserted in `seasonal.test.ts`).

### Extra features evaluated and shipped

| Feature                    | Verdict     | Notes                                                                                                                          |
| -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Smart Search (⌘K / Ctrl+K) | **in**      | indexes the same data files the pages render; concepts searchable but labelled; hotkey silent while the entrance owns the page |
| Favourites                 | **in**      | local-only (no accounts exist); hearts sit outside nested controls; sanitised persistence                                      |
| Your Next Cup              | **in**      | 3 questions; scores only verified drinks from menu facts; "something without coffee" gets an honest answer, not a fake match   |
| Seasonal Drops             | **in**      | data switch + band, see above                                                                                                  |
| Product Stories            | **partial** | concept sheets + product detail pages carry the story; no invented farm biographies                                            |
| Journal                    | **in**      | 4 original brewing notes, index + article routes, related-product links                                                        |
| Ritual Passport            | **out**     | needs accounts + a backend; documented as future work                                                                          |
| Order Status               | **out**     | needs a real order backend; the site is honest demo-mode already                                                               |

### Routes

`/` `/menu` `/menu/:id` `/shop` `/shop/:slug` `/journal` `/journal/:slug`
`/kitchen` `/order` `/contact` `/privacy` `/terms` `*` (404).
All lazy-loaded per route; nav updated (Journal added).

### Copy rules kept

No invented prices, hours, allergens, awards, statistics or history. Legal
pages state what the site actually does (no cookies, no accounts, EmailJS
forms, demo-mode newsletter). Allergen info is honestly declared as _not
published yet_ with a path to ask.

---

## 3. Engineering report

### Architecture

- **React 19 + Vite 7 + TS 5.9 strict** (incl. `noUncheckedIndexedAccess`),
  Tailwind 4, Zustand 5, RHF+Zod, Motion 14, Router 7 (lazy route chunks).
- **three.js 0.187 + @react-three/fiber 9** — drei uninstalled (not needed);
  hand-rolled lathe geometry, canvas textures, RoomEnvironment PMREM.
  three.js enters the bundle **only** via `React.lazy` of the scene modules
  (`Studio-*.js` = 937 kB separate chunk; jsdom never evaluates it).
- **Ritual layer** (`src/features/ritual/`): one timeline module is the single
  source of truth for stages, camera and scene state; scenes are pure readers
  of `ritualSceneState(progress)`. The entrance and scroll-built hero have since
  been replaced by the supplied cinematic film; see
  `docs/CINEMATIC_RITUAL.md`.
- **Truth-split data layer** with type-level guarantees (section 2).
- Cart unchanged in contract (v2 `morrow-cart` storage, integer cents,
  cross-tab sync); customiser produces `Purchasable` only when valid.

### Bugs found and fixed during verification

1. **Fill started at 70%** — `ritualSceneState` used `Math.max` over three
   `mapRange` ramps; because `mapRange` clamps its _output_ to `out0` before
   the input window, the cup was three-quarters full at progress 0. Fixed to
   piecewise ramps (caught by the new timeline suite).
2. **`clamp01(NaN)` returned NaN** — now clamps non-finite input to 0.
3. **`beans.first-light` pointed at a missing image** (`/images/iced-coffee.jpg`
   never existed) — photograph generated to match its existing alt text.
4. **10 JPEGs without WebP siblings** — `ProductImage` derives a `<source>`
   webp path, so a missing sibling breaks the image for every modern browser.
   All derivatives regenerated.
5. Video hero deletions reconciled across size-check, README and assets docs.

### Honest limitations

- **No e2e run, no screenshots.** The sandbox has no browser binary and
  Playwright's CDN is outside the network allowlist (`playwright install` was
  NOT attempted). `e2e/order-flow.spec.ts` was hand-reconciled with the new
  DOM (entrance dismissal, article selectors, newsletter scoping) but is
  **unexecuted** — it must run in CI before merge.
- **No device/visual QA** beyond code-level responsive work — treat the visual
  pass as pending on a real browser.
- EmailJS keys are not configured: forms run in demo mode and say so.
- The `public/images/concepts/*` and `iced-coffee.jpg` photographs are
  **AI-generated** (disclosed in `docs/IMAGE_AUDIT.md`) — replace with
  photography when available.

---

## 4. Verification report

All commands run on this branch, at commit `4d8792d` (docs commit follows):

| Gate               | Command                | Result                                                         |
| ------------------ | ---------------------- | -------------------------------------------------------------- |
| Typecheck          | `npm run typecheck`    | ✅ clean (0 errors)                                            |
| Lint               | `npm run lint`         | ✅ clean (0 errors, 0 warnings)                                |
| Unit/integration   | `npm run test`         | ✅ **269/269** across 27 files                                 |
| Build + asset size | `npm run build`        | ✅ built in ~4.9 s; `check-public-size` passed                 |
| Format             | `npm run format:check` | ✅ all files                                                   |
| E2E                | `npm run test:e2e`     | ⚠️ **not run** — no browser binary available (see limitations) |

Notable suites: ritual timeline (14), configuration engine (9), truth split
(5), favourites (7), quiz matching (6), search index (8), journal (6),
seasonal (3), menu page integration (13), app smoke (23 incl. every route,
concept no-cart, document structure).

### Journeys A–D (by inspection against the suites; e2e pending CI)

- **A — First visit:** entrance plays with skip → hero auto-plays → scroll
  scrubs to headline → CTAs work. Covered by intro/hero unit behaviour + smoke
  h1 assertion; needs the e2e run for pixel truth.
- **B — Menu → customise → basket → order:** smoke + menu integration +
  cart store tests assert each step incl. quantity, persistence, empty-basket
  refusal, form validation and demo receipt.
- **C — Discovery:** smart search (⌘K), favourites filter, quiz result →
  add-to-basket, journal → related product — unit-covered (search/quiz/
  favourites suites).
- **D — Honesty paths:** concept page has no price/cart (smoke + e2e spec),
  allergen note present, demo-mode receipts, seasonal band gated — unit +
  smoke covered.

---

## 5. GitHub delivery

- Branch `arena/88dbfcee-morrow-coffee-co`, incremental commits, configured
  Git identity (`Meentv <256508723+Meentv@users.noreply.github.com>`), no
  history rewrite, no force-push.
- One reviewable PR with this report, `MENU_PROPOSALS.md`,
  `OWNER_APPROVALS.md`, the ritual documentation and the updated
  README/IMAGE_AUDIT.
- **Not merged.** Merge, deployment, and any publication of unverified content
  are owner-approval gates.

## 6. Owner approvals required (summary — see `OWNER_APPROVALS.md`)

1. The 8 proposed drinks: recipes, prices, names → activate or reject.
2. Seasonal drop on/off and its rotation.
3. Journal publication dates/voice sign-off.
4. EmailJS credentials + newsletter provider (or keep demo mode).
5. Legal pages review (privacy/terms are drafts for a lawyer's eye).
6. Photography: accept AI-generated concept images or supply real ones.
7. Merge + deploy.
