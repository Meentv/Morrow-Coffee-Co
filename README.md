<div align="center">

# Morrow Coffee Co.

**A warm, editorial storefront for coffee, kitchen and private-chef bookings.**

![React 19](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-267_passing-2f7d4f)

</div>

![The Morrow homepage — a cinematic coffee hero over a warm editorial layout](docs/screenshots/home-desktop.png)

Morrow Coffee Co. began as a five-page vanilla HTML/CSS/JS site. This repository is
the full rebuild: a production-ready **React 19 + Vite + TypeScript** storefront
with a cinematic entrance, a real cart and checkout flow, typed menu data, and a
private-chef enquiry path. The original site is preserved byte-for-byte in
[`legacy/vanilla/`](./legacy/vanilla) for reference.

> **Status** — Front-end complete and verified locally. Form submissions run
> against a **mock service layer** (demo mode) until EmailJS credentials are
> supplied. The site is **not deployed yet**; §10 covers Vercel, Netlify and any
> static host.

---

## Contents

1. [Quick start](#1-quick-start)
2. [Screenshots](#2-screenshots)
3. [What's inside](#3-whats-inside)
4. [Technology stack](#4-technology-stack)
5. [Architecture](#5-architecture)
6. [Routes](#6-routes)
7. [Scripts](#7-scripts)
8. [Environment variables](#8-environment-variables)
9. [Testing](#9-testing)
10. [Build & deployment](#10-build--deployment)
11. [The cinematic ritual](#11-the-cinematic-ritual)
12. [Photography & assets](#12-photography--assets)
13. [Architectural decisions](#13-architectural-decisions)
14. [Known limitations](#14-known-limitations)
15. [Project docs](#15-project-docs)
16. [Licensing](#16-licensing)

---

## 1. Quick start

Requires **Node ≥ 20.19**.

```bash
git clone <your-repo-url>
cd Morrow-Coffee-Co
npm install
npm run dev          # http://localhost:5173
```

Optional: `cp .env.example .env.local` to enable real email delivery and set the
public origin. Without it the app runs in demo mode and says so in the UI.

---

## 2. Screenshots

Captured from the running app on 2026-12-17 at **1280 × 800** (desktop) and
**375 × 812 @2×** (phone). All screenshots live in
[`docs/screenshots/`](./docs/screenshots).

**Home** — the film's final frame becomes a full-bleed hero with editable HTML
copy; on phones it becomes a cinema block above the same copy.

| Menu                                                | Shop                                            |
| :-------------------------------------------------- | :---------------------------------------------- |
| ![Menu page](docs/screenshots/menu-desktop.png)     | ![Shop page](docs/screenshots/shop-desktop.png) |
| Search, filters, verified products, marked concepts | Six coffees, three bag sizes, five grinds       |

| Kitchen                                               | Journal                                               |
| :---------------------------------------------------- | :---------------------------------------------------- |
| ![Kitchen page](docs/screenshots/kitchen-desktop.png) | ![Journal page](docs/screenshots/journal-desktop.png) |
| Private-chef services and a five-field enquiry        | Original brewing notes, index and article routes      |

| Contact                                               | Order                                             |
| :---------------------------------------------------- | :------------------------------------------------ |
| ![Contact page](docs/screenshots/contact-desktop.png) | ![Order page](docs/screenshots/order-desktop.png) |
| Enquiry form, visit details and a four-item FAQ       | Basket, pickup/delivery rules and the order form  |

**Phone** — the hero becomes a cinema block above the copy; the menu keeps the
same filters and product cards at 375 px.

| Home (phone)                                         | Menu (phone)                                         |
| :--------------------------------------------------- | :--------------------------------------------------- |
| ![Home on a phone](docs/screenshots/home-mobile.png) | ![Menu on a phone](docs/screenshots/menu-mobile.png) |
| The phone-specific cinema-block hero                 | The same filters and product cards at 375 px         |

---

## 3. What's inside

### The experience

- **Act I — the entrance.** Every full entry plays the supplied MORROW film:
  brand card, an honest loading beat, the coffee ritual, then the homepage.
  Visible **Skip** and **pause** controls, Escape to exit, autoplay fallback,
  and a still card for reduced-motion or data-saver visitors
  ([`docs/CINEMATIC_RITUAL.md`](./docs/CINEMATIC_RITUAL.md)).
- **Act II — the hero.** The film's final held frame becomes the homepage hero,
  sharing the **same** `<video>` element — no second download, no competing
  players.
- **Smart Search** — ⌘K / Ctrl+K over menu, concepts, coffees, journal and pages.
- **Favourites & Your Next Cup** — local-only saves and a three-question quiz
  scored over verified products only.
- **A real basket** — drinks, food _and_ beans in one persistent cart with
  cross-tab sync and integer-cent maths.

### The storefront

| Area       | Detail                                                                                                                                                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing    | 12 pages + a 404, all lazy-loaded via `React.lazy` + `Suspense` (incl. `/menu/:id`, `/shop/:slug`, `/journal/:slug`, `/privacy`, `/terms`)                                                                                                         |
| Shop       | 6 coffees × 3 bag sizes × 5 grinds; variant price + price-per-100g computed from integer cents; roast filter with `aria-pressed`; variant identity in the basket id so the same bean at two grinds is two lines                                    |
| Menu       | Typed data with a **verified/proposed truth split** (proposals carry `priceCents: null` and cannot reach the cart), category filter (`aria-pressed`), search over name/description/category, `?cat=`/`?q=` URL state, detail pages, concept sheets |
| Concepts   | 8 proposed drinks grouped by family behind an explicit notice; PROPOSED stamp on every photo; "Price on approval"; seasonal family gated by one data switch                                                                                        |
| Search     | Smart Search dialog (⌘K / Ctrl+K), indexes the same data files the pages render, concepts labelled as proposals, hotkey silent while the entrance owns the page                                                                                    |
| Favourites | Local-only hearts on menu cards, "Saved" filter pill, sanitised localStorage persistence (no accounts, nothing leaves the device)                                                                                                                  |
| Quiz       | "Your Next Cup" — 3 questions scored from menu facts over verified drinks only; honest answer for "something without coffee"                                                                                                                       |
| Journal    | 4 original brewing notes, index + article routes, drop-cap typography, related-product links that only render when the product exists                                                                                                              |
| Cart       | Add/remove/increment/decrement, integer cents, `localStorage` persistence under the **original** `morrow-cart` key with legacy migration, cross-tab sync, 99-per-line / 50-line caps                                                               |
| Order      | Empty-cart block, delivery-address rule, full line-item payload (ids, quantities, unit + line totals, currency), double-submit guard, basket cleared only on success                                                                               |
| Kitchen    | 5-field private-chef enquiry, email-or-phone union validation                                                                                                                                                                                      |
| Contact    | Enquiry form, phone/email links, 4-item FAQ                                                                                                                                                                                                        |
| Newsletter | Zod email validation, loading/success/error, honest demo notice                                                                                                                                                                                    |

### The foundations

| Area   | Detail                                                                                                                                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Email  | EmailJS transport, one template for all five forms, `reply_to` wired from each form, rate-limit and misconfiguration surfaced distinctly, never a fake success                                                                                   |
| Toasts | success/error/info, deduped, capped stack, auto-dismiss, dismiss button, single `aria-live="polite"` region                                                                                                                                      |
| Footer | Gooey bubble animation via SVG `feGaussianBlur` + `feColorMatrix` (no JS animation loop), oversized display headline, real newsletter form, four-column directory, and a WCAG 2.2.2 Pause/Play control that defaults to the OS motion preference |
| Glass  | Three tokenised surfaces (`glass`, `glass-light`, `glass-dark`) reserved for floating UI and panels over photography, each with a solid `@supports` fallback so contrast never depends on `backdrop-filter`                                      |
| Forms  | Floating-label fields with a persistent real `<label>`, 48px touch targets, 16px mobile text, inline errors with icons, segmented radio groups, `aria-invalid` + `role="alert"`                                                                  |
| A11y   | Skip link, landmarks, one `h1`/page, 4.5:1 text contrast, visible focus rings, labelled fields, modal focus trap + restore, reduced-motion support                                                                                               |
| SEO    | Per-route title/description/OG/Twitter, `noindex` on 404, canonical only when a real origin is configured                                                                                                                                        |

---

## 4. Technology stack

**Core** — React 19.3 · Vite 7.1 · TypeScript 5.9 (`strict`, plus
`noUncheckedIndexedAccess` and `erasableSyntaxOnly`) · React Router 7.18 ·
Tailwind CSS 4.3 (via `@tailwindcss/vite`, tokens in `@theme`)

**State** — Zustand 5.1 with `persist`; cross-tab sync via a `storage` listener

**Forms** — React Hook Form 7.66 · Zod 4.6 · `@hookform/resolvers` 5.2

**Animation** — Motion 14.14 (`motion/react`)

**3D** — three.js 0.187 · `@react-three/fiber` 9.8, strictly lazy (the drink
preview only)

**Email** — EmailJS `@emailjs/browser` 5.0 (no server; see
[`docs/EMAIL_SETUP.md`](./docs/EMAIL_SETUP.md))

**Quality** — Vitest 3.2 · Testing Library 16.3 · Playwright 1.65 · ESLint 9
(flat config, `jsx-a11y`, React Hooks/Compiler rules) · Prettier 3.6

<details>
<summary>Why Vitest 3 + Vite 7 rather than the newest majors</summary>

`vitest@4` pulls a peer set (`@vitest/browser-playwright`, `@napi-rs/canvas`,
`jsdom@27`) that crashes npm's arborist with `Cannot read properties of null
(reading 'edgesOut')` — a plain `npm install` fails before any code runs. This
combination installs cleanly with no `--legacy-peer-deps` flag. Everything else
is on its latest stable major.

</details>

---

## 5. Architecture

```
src/
├── app/                  App.tsx · router.tsx (lazy routes) · AppLayout.tsx
├── components/
│   ├── ui/               Button · Container/Section · Eyebrow · Field · Reveal · FormStatus · Skeleton
│   ├── layout/           Header · Footer · Brand · PageHero · SectionHead · GooBubbles
│   ├── navigation/       CartButton · MobileNav
│   ├── feedback/         Toast · toast.store · PageLoading · RouteError
│   └── seo/              Seo (per-route title/description/OG/robots)
├── features/
│   ├── cinematic/        entrance film + hero (one <video>), sequence hook, intro store
│   ├── customiser/       drink customiser configuration + UI
│   ├── ritual/           lazy three.js drink preview + WebGL guard
│   ├── menu/ · shop/ · cart/ · order/ · kitchen/ · contact/
│   └── search/ · favourites/ · quiz/ · home/
├── pages/                12 route components + NotFoundPage
├── data/                 menu.ts · menuProposed.ts · beans.ts · journal.ts · seasonal.ts · faq.ts
├── lib/                  currency.ts · constants.ts · formatDate.ts · image.ts · media.ts · utils.ts
├── hooks/                useInViewOnce · usePrefersReducedMotion
├── services/             form.service.ts  ← single submission boundary
├── styles/               globals.css (@theme tokens) · fonts.css
├── types/                api.ts (SubmissionResult)
└── main.tsx

public/                   favicon.svg · images/ · media/ (film encodes + poster) · robots.txt
docs/                     CINEMATIC_RITUAL · IMAGE_AUDIT · MIGRATION · REDESIGN_REPORT ·
                          MENU_PROPOSALS · OWNER_APPROVALS · EMAIL_SETUP · screenshots/
e2e/                      order-flow.spec.ts
legacy/vanilla/           the untouched original site
```

**Boundaries that matter**

- `features/*/schemas` — validation only, no UI. Shared by form and tests.
- `services/form.service.ts` — the only place that knows how to submit. Swapping
  mock → live is an env var, not a refactor.
- `data/menu.ts` — the single source of truth for products. No product is
  hardcoded in JSX anywhere.
- `lib/currency.ts` — the only module allowed to format or parse money.
- `features/cinematic/` — one sequence hook owns the film; the entrance and hero
  only read its state.

---

## 6. Routes

| Path             | Page                                           |
| ---------------- | ---------------------------------------------- |
| `/`              | Home — seven chapters after the cinematic hero |
| `/menu`          | Menu — search, filters, concepts, quiz         |
| `/menu/:itemId`  | Menu item detail                               |
| `/shop`          | Shop — retail coffee                           |
| `/shop/:slug`    | Bean detail                                    |
| `/journal`       | Journal index                                  |
| `/journal/:slug` | Journal article                                |
| `/kitchen`       | Private chef & coffee-bar bookings             |
| `/order`         | Checkout (pickup / delivery)                   |
| `/contact`       | Enquiry, visit details, FAQ                    |
| `/privacy`       | Privacy                                        |
| `/terms`         | Terms                                          |
| `*`              | 404 (noindex)                                  |

---

## 7. Scripts

| Command                    | What it does                                          |
| -------------------------- | ----------------------------------------------------- |
| `npm run dev`              | Vite dev server on `0.0.0.0:5173`                     |
| `npm run build`            | Public-size guard → `tsc -b` → `vite build` → `dist/` |
| `npm run preview`          | Serve the production build at `http://localhost:4173` |
| `npm run typecheck`        | `tsc -b --noEmit`                                     |
| `npm run lint`             | ESLint (flat config, a11y + hooks rules)              |
| `npm run lint:fix`         | ESLint with `--fix`                                   |
| `npm run format`           | Prettier write                                        |
| `npm run format:check`     | Prettier check                                        |
| `npm test`                 | Vitest, single run                                    |
| `npm run test:watch`       | Vitest watch mode                                     |
| `npm run test:coverage`    | Vitest with coverage                                  |
| `npm run test:e2e:install` | One-time Playwright Chromium download                 |
| `npm run test:e2e`         | Playwright end-to-end spec                            |

---

## 8. Environment variables

| Variable                   | Required       | Purpose                                                                                                                                                |
| -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_SITE_URL`            | recommended    | Public origin, no trailing slash. Enables canonical URLs + absolute OG images. Unset ⇒ canonical is **omitted** rather than pointing at a fake domain. |
| `VITE_EMAILJS_SERVICE_ID`  | for real email | EmailJS service id. Missing ⇒ **demo mode**, clearly labelled.                                                                                         |
| `VITE_EMAILJS_TEMPLATE_ID` | for real email | EmailJS template id (one template serves all forms).                                                                                                   |
| `VITE_EMAILJS_PUBLIC_KEY`  | for real email | EmailJS public key. Publishable by design; restrict with the dashboard's allowed-origins list.                                                         |
| `VITE_CONTACT_EMAIL`       | optional       | Where notified emails are delivered. Defaults to the address in `form.service.ts`.                                                                     |
| `VITE_ANALYTICS_ID`        | optional       | Reserved, not wired up.                                                                                                                                |

Only `VITE_`-prefixed values reach the browser. **Never** put a secret in one.
Full 5-minute walkthrough, including the exact template body to paste into the
EmailJS dashboard: [`docs/EMAIL_SETUP.md`](./docs/EMAIL_SETUP.md).

---

## 9. Testing

```bash
npm test                   # Vitest
npm run test:e2e:install   # one-time Chromium download
npm run test:e2e           # Playwright, builds + previews automatically
```

Results from this checkout (2026-12-17):

| Check               | Result                                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`          | **31 files · 267 tests · all passing**                                                                                           |
| `npm run typecheck` | passes, no type errors                                                                                                           |
| `npm run lint`      | 0 errors, 0 warnings                                                                                                             |
| `npm run build`     | succeeds; largest chunk 943 kB (lazy 3D)                                                                                         |
| `npm run test:e2e`  | not run here — Playwright's browser download is unavailable in this environment; the spec is committed and runs in CI or locally |

Unit and integration tests cover the cart and cross-tab sync, money maths, form
schemas, the verified/proposed truth split, search indexing, favourites, the
cinematic state machine, the footer, and page-level rendering.

---

## 10. Build & deployment

```bash
npm run build        # → dist/
npm run preview      # check the production build locally
```

**Vercel** — `vercel.json` is committed (SPA rewrite + immutable asset caching).

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

**Netlify** — `netlify.toml` is committed (`/*` → `/index.html`, 200).

```bash
npm i -g netlify-cli
netlify deploy --build            # draft
netlify deploy --build --prod     # production
```

**Any static host** — upload `dist/` and configure a catch-all rewrite to
`/index.html`, otherwise deep links (`/menu?cat=coffee`) 404 on refresh.
Set the env vars in the platform's dashboard, not in a committed file.

---

## 11. The cinematic ritual

The signature opening is a film. The supplied HappyWān clip contains the MORROW
wordmark, the pour, the stir and the finished cup in one 25-second take, so the
entrance and the hero share a **single** `<video>` element — no second download,
no competing players.

- Delivery: VP9/WebM first (≈0.74 MB), H.264 second (≈1.3 MB), audio stripped,
  with a 9 kB finished-cup poster.
- Reduced-motion and data-saver visitors get a still path that never downloads
  the film.
- The phone layout uses a full-width cinema block because no portrait master was
  supplied; the 16:9 frame keeps the baked-in wordmark intact.
- Controls: Skip is available from the first frame, pause toggles playback,
  Escape exits, and a video failure falls back to the still card.

Asset inventory, the full sequence, encode commands, accessibility notes and
tuning knobs: [`docs/CINEMATIC_RITUAL.md`](./docs/CINEMATIC_RITUAL.md).

**Three.js remains only where it earns its place** — the live drink preview in
the customiser and the closing chapter (`src/features/ritual/preview/`). It is
strictly lazy (its own ≈944 kB / 254 kB gzip chunk) and jsdom never evaluates it.
The old entrance canvas, scroll-scrubbed hero and their timeline were removed
with the migration.

---

## 12. Photography & assets

Photography is documented file-by-file in
[`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md): 20 supplied photographs cropped
into 23 delivered files, plus 9 **AI-generated** images (8 concept photos and
First Light's iced coffee) that are disclosed there and flagged for replacement
with real photography if the owner prefers.

- 9 of the 20 source frames carry a visible stock-site watermark.
- 2 product cards still show a photo of the wrong product ("Vanilla Cloud" is a
  matcha drink, "Burnt Honey Cake" is a pastry tray). Both are flagged in the UI
  with a "photo pending" badge rather than silently re-captioned.

---

## 13. Architectural decisions

1. **Integer cents everywhere.** Floats are banned from money. `formatCents` is
   the only formatter; `parseAmountToCents` refuses a third decimal rather than
   rounding silently.
2. **The reveal/hover bug is fixed structurally.** The original put the
   scroll-reveal `transform` and the `:hover` lift on the _same_ element; equal
   specificity plus cascade order meant the lift never fired. Reveal now lives on
   a wrapper, the lift on the card. A regression test asserts they stay separated.
3. **One submission boundary.** All five forms call
   `submitForm(kind, payload, { replyTo })`. Demo vs live is decided inside that
   module, and the result is tagged `mode: "demo" | "live"` so the UI can be
   honest instead of promising an order reached a kitchen.
4. **Verified vs proposed is enforced by types, not by convention.**
   `MenuItem` requires integer cents and `status: "verified"`; `ProposedItem`
   forces `priceCents: null` and `status: "proposed"`. The cart accepts only
   `Purchasable`, so a concept _cannot_ be added even by mistake, and
   `truthSplit.test.ts` fails the build if someone activates one in place.
5. **One film, one owner.** `useCinematicSequence` owns every phase of the
   entrance and hero; the components only read it. The film mounts at the app
   shell, so a deep link opens with the ritual and client-side navigation never
   restarts it.
6. **URL is the state for menu filtering.** `?cat=` / `?q=` means deep links,
   refreshes, shares and the back button all work for free.
7. **Demo mode is never dressed up as success.** Success panels state "Demo
   mode — your details stayed in this browser and were not sent to Morrow."
8. **Contrast fix, not a redesign.** Brand gold is 2.87:1 on cream — unusable for
   label text. Added `--color-gold-ink` (#94601f, 5.23:1) for small gold text and
   kept the original gold for accents, dots and backgrounds. The original
   `--muted` (3.4:1) is supplemented by `--color-muted-strong` (6.78:1) for body copy.

---

## 14. Known limitations

- **Forms submit to a mock** until EmailJS credentials are supplied. No email,
  CRM or kitchen printer is connected; the UI says so honestly (demo-mode
  receipts).
- **Photography is preview-grade** — watermarks and two mismatched product photos
  are disclosed in [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md) and badged in
  the UI.
- **9 AI-generated concept/product images** stand in for photography that does
  not exist yet; they are disclosed in the audit.
- **E2E is not run in this environment** (no Playwright browser). The spec is
  committed and must run in CI or locally before a release.
- **No Lighthouse measurement** — performance and accessibility targets were not
  scored; §10 explains how to run it yourself.
- **SPA SEO**: titles/OG are set at runtime, so crawlers that do not run JS see
  the static defaults in `index.html`. Add prerendering if per-route SEO matters.
- **No tax, delivery fee, or payment.** The original had none; `totals.totalCents`
  exists as the seam for a delivery fee.

---

## 15. Project docs

- [`docs/CINEMATIC_RITUAL.md`](./docs/CINEMATIC_RITUAL.md) — the cinematic
  entrance + film hero: asset inventory, sequence, playback rules, encode
  commands, accessibility and tuning knobs.
- [`docs/MIGRATION.md`](./docs/MIGRATION.md) — page/section/component mapping, every
  original interaction, all 26 documented changes and bug fixes, and the token
  translation table.
- [`docs/REDESIGN_REPORT.md`](./docs/REDESIGN_REPORT.md) — the full redesign
  delivery: creative/product/engineering/verification reports and the approval
  gates.
- [`docs/MENU_PROPOSALS.md`](./docs/MENU_PROPOSALS.md) — the 8 concepts and the
  exact checklist for activating (or rejecting) them.
- [`docs/OWNER_APPROVALS.md`](./docs/OWNER_APPROVALS.md) — everything that needs
  the owner's sign-off before merge, deploy or publication.
- [`docs/EMAIL_SETUP.md`](./docs/EMAIL_SETUP.md) — connecting real email in 5 minutes,
  including the template body and every variable it receives.
- [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md) — the delivered files with true
  dimensions and weights, which upload each one came from, the watermark
  disclosure, the crop decisions, and the replacement list.
- [`docs/screenshots/`](./docs/screenshots) — the captures used in §2.
- [`legacy/vanilla/`](./legacy/vanilla) — the original site, untouched.

---

## 16. Licensing

- **Code** in this repository: © 2025 Morrow Coffee Co.
- **Fonts**: Inter © The Inter Project Authors, Fraunces © Undercase Type — both
  SIL Open Font License 1.1, self-hosted via `@fontsource-variable`.
- **React**: MIT. **Tailwind CSS**: MIT. **Motion**: MIT. **EmailJS browser SDK**: MIT.
- **Photography**: 20 photographs supplied by the site owner, cropped and
  optimised into 23 files (JPEG + WebP). Provenance, watermarks and the two
  outstanding product mismatches are documented in
  [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md). **9 of the 20 source frames
  carry a visible stock-site watermark** and should be replaced with licensed or
  original photography before launch.
- **3D**: three.js (MIT) and @react-three/fiber (MIT); all geometry/textures
  are hand-built in code — no third-party models or assets.
- **Film**: the MORROW ritual film supplied by the site owner (HappyWān AI).
  The source master lives in `assets/source/`; only the web encodes and poster
  in `public/media/` are published.

---

<div align="center">

© 2025 Morrow Coffee Co. · Made slowly. Served warmly.

</div>
