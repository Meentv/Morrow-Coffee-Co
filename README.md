<div align="center">

# Morrow Coffee Co.

**A warm, editorial storefront for coffee, kitchen and private-chef bookings.**

![React 19](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-257_passing-2f7d4f)

</div>

![The Morrow homepage - a two-column hero with a latte photograph](docs/screenshots/home-desktop.png)

Morrow Coffee Co. began as a five-page vanilla HTML/CSS/JS site. This repository is
the rebuild: a **React 19 + Vite + TypeScript** storefront with a typed menu, a real
cart and checkout flow, a coffee shop, and a private-chef enquiry path. The original
site is preserved byte-for-byte in [`legacy/vanilla/`](./legacy/vanilla).

> **Status** - Front end complete; unit, build and end-to-end checks all pass. Form
> submissions run against a **mock service layer** (demo mode) until EmailJS
> credentials are supplied. Not deployed yet - the go-live and acceptance
> checklist is in [`docs/HANDOVER.md`](./docs/HANDOVER.md); deployment steps are
> under [Deployment](#deployment).

---

## Quick start

Requires **Node ≥ 20.19**.

```bash
npm install
npm run dev          # http://localhost:5173
```

Optional: `cp .env.example .env.local` to enable real email delivery and set the public
origin. Without it the app runs in demo mode and says so in the UI.

---

## Screenshots

Captured from the running app at **1280 × 800** (desktop) and **375 × 812** (phone).
All captures live in [`docs/screenshots/`](./docs/screenshots).

| Menu                                            | Shop                                            |
| :---------------------------------------------- | :---------------------------------------------- |
| ![Menu page](docs/screenshots/menu-desktop.png) | ![Shop page](docs/screenshots/shop-desktop.png) |
| Filters, search and 12 verified products        | Six coffees, three bag sizes, five grinds       |

| Kitchen                                               | Journal                                               |
| :---------------------------------------------------- | :---------------------------------------------------- |
| ![Kitchen page](docs/screenshots/kitchen-desktop.png) | ![Journal page](docs/screenshots/journal-desktop.png) |
| Private-chef services and a five-field enquiry        | Brewing notes, index and article routes               |

| Contact                                               | Order                                             |
| :---------------------------------------------------- | :------------------------------------------------ |
| ![Contact page](docs/screenshots/contact-desktop.png) | ![Order page](docs/screenshots/order-desktop.png) |
| Enquiry form, visit details and a short FAQ           | Basket, pickup/delivery rules and the order form  |

| Home (phone)                                         | Menu (phone)                                         |
| :--------------------------------------------------- | :--------------------------------------------------- |
| ![Home on a phone](docs/screenshots/home-mobile.png) | ![Menu on a phone](docs/screenshots/menu-mobile.png) |
| Hero, then the story in one column                   | The same filters and product cards at 375 px         |

---

## Routes

| Route            | Page                                    |
| ---------------- | --------------------------------------- |
| `/`              | Home                                    |
| `/menu`          | Menu (filter + search, `?cat=` / `?q=`) |
| `/menu/:itemId`  | Product detail and add-to-basket        |
| `/shop`          | Coffee shop                             |
| `/shop/:slug`    | Coffee detail                           |
| `/journal`       | Journal index                           |
| `/journal/:slug` | Journal article                         |
| `/kitchen`       | Private chef & coffee-bar bookings      |
| `/order`         | Checkout (pickup / delivery)            |
| `/contact`       | Enquiry, visit details, FAQ             |
| `/privacy`       | Privacy                                 |
| `/terms`         | Terms                                   |
| `*`              | 404 (noindex)                           |

---

## Project structure

```
src/
  app/            router, app shell, route-level Suspense
  pages/          one file per route (all lazy-loaded)
  components/     layout, UI primitives, feedback (toast, errors)
  features/       cart · menu · shop · journal · kitchen · order · contact
                  favourites · search · customiser · home
  data/           typed menu, beans, journal and seasonal content
  lib/            money, currency, constants, utils
  styles/         Tailwind entry + design tokens
docs/             IMAGE_AUDIT · MIGRATION · MENU_PROPOSALS · OWNER_APPROVALS ·
                  EMAIL_SETUP · screenshots
legacy/vanilla/   the original site, untouched
```

Every route is its own chunk (`React.lazy` + `Suspense` in `AppLayout`), so a visitor
who never opens `/menu` never downloads the menu page.

---

## Scripts

| Command                    | What it does                                          |
| -------------------------- | ----------------------------------------------------- |
| `npm run dev`              | Vite dev server on `0.0.0.0:5173`                     |
| `npm run build`            | Public-size guard → `tsc -b` → `vite build` → `dist/` |
| `npm run preview`          | Serve the production build at `http://localhost:4173` |
| `npm run typecheck`        | `tsc -b --noEmit`                                     |
| `npm run lint`             | ESLint (flat config, a11y + hooks rules)              |
| `npm run format`           | Prettier write                                        |
| `npm test`                 | Vitest, single run                                    |
| `npm run test:coverage`    | Vitest with coverage                                  |
| `npm run test:e2e:install` | One-time Playwright Chromium download                 |
| `npm run test:e2e`         | Playwright end-to-end spec                            |

---

## Environment variables

| Variable                   | Required       | Purpose                                                                                        |
| -------------------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`            | recommended    | Public origin, no trailing slash. Enables canonical URLs + absolute OG images.                 |
| `VITE_EMAILJS_SERVICE_ID`  | for real email | EmailJS service id. Missing ⇒ **demo mode**, clearly labelled.                                 |
| `VITE_EMAILJS_TEMPLATE_ID` | for real email | EmailJS template id (one template serves all forms).                                           |
| `VITE_EMAILJS_PUBLIC_KEY`  | for real email | EmailJS public key. Publishable by design; restrict with the dashboard's allowed-origins list. |
| `VITE_CONTACT_EMAIL`       | optional       | Where notified emails are delivered.                                                           |

Only `VITE_`-prefixed values reach the browser. **Never** put a secret in one. The
five-minute walkthrough is in [`docs/EMAIL_SETUP.md`](./docs/EMAIL_SETUP.md).

---

## Testing

```bash
npm test                   # Vitest
npm run test:e2e:install   # one-time Chromium download
npm run test:e2e           # Playwright, builds + previews automatically
```

Results from this checkout:

| Check               | Result                                                                      |
| ------------------- | --------------------------------------------------------------------------- |
| `npm test`          | **27 files · 257 tests · all passing**                                      |
| `npm run typecheck` | passes, no type errors                                                      |
| `npm run lint`      | 0 errors, 0 warnings                                                        |
| `npm run build`     | succeeds; largest chunk 644 kB (209 kB gzip)                                |
| `npm run test:e2e`  | **20 tests · desktop + Pixel 7 · all passing** against the production build |

On a bare Linux container the Playwright browser also needs its system libraries:
`npx playwright install-deps chromium`.

Coverage includes the cart and cross-tab sync, money maths, form schemas, the
verified/proposed split, search indexing, favourites, the customiser engine, and
page-level rendering for every route.

---

## Deployment

```bash
npm run build        # → dist/
npm run preview      # check the production build locally
```

- **Vercel** - `vercel.json` is committed (SPA rewrite + immutable asset caching):
  `vercel --prod`.
- **Netlify** - `netlify.toml` is committed (`/*` → `/index.html`, 200):
  `netlify deploy --build --prod`.
- **Any static host** - upload `dist/` and configure a catch-all rewrite to
  `/index.html`, otherwise deep links 404 on refresh.

Set the environment variables in the host's dashboard, not in a committed file.

---

## Performance notes

- No 3D. The supplied film is one 25 s muted encode (~0.8 MB) used in two
  stretches: its MORROW title card (0–3.2 s) is the begin screen, and the
  homepage hero picks the film up at the pour, filling the first screen behind
  the headline and resting on its final frame. Both are skipped entirely under
  reduced motion, where that final frame is served as a still. There is no
  second video and no playback controls.
- Photography ships as WebP with a JPEG fallback (`ProductImage`), every image has
  intrinsic `width`/`height` (CLS 0), offscreen photos are `loading="lazy"`, and only
  the hero and first row are eager with `fetchpriority="high"`.
- The film is one ~0.8 MB muted encode with a 7 kB final-frame poster; the whole
  `public/media` folder is 1.6 MB and the whole `public/images` folder is 2.8 MB.
- `npm run build` refuses to ship any single file in `public/` over 1.5 MB
  (`scripts/check-public-size.mjs`).

---

## Photography & assets

Photography is documented file-by-file in [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md):
20 supplied photographs cropped into 23 delivered files, plus 9 **AI-generated** images
(8 concept photos and the iced coffee) that are disclosed there and flagged for
replacement with real photography if the owner prefers.

- 9 of the 20 source frames carry a visible stock-site watermark.
- 2 product cards still show a photo of the wrong product ("Vanilla Cloud" is a matcha
  drink, "Burnt Honey Cake" is a pastry tray). Both are flagged in the UI with a
  "photo pending" badge rather than silently re-captioned.

---

## Project docs

- [`docs/HANDOVER.md`](./docs/HANDOVER.md) - what was verified, the go-live
  checklist, deployment runbook and the post-deploy acceptance test.
- [`docs/MIGRATION.md`](./docs/MIGRATION.md) - page/section/component mapping, every
  original interaction, and the token translation table.
- [`docs/MENU_PROPOSALS.md`](./docs/MENU_PROPOSALS.md) - the 8 concepts and the exact
  checklist for activating (or rejecting) them.
- [`docs/OWNER_APPROVALS.md`](./docs/OWNER_APPROVALS.md) - everything that needs the
  owner's sign-off before deploy or publication.
- [`docs/EMAIL_SETUP.md`](./docs/EMAIL_SETUP.md) - connecting real email in 5 minutes.
- [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md) - every delivered file with true
  dimensions and weights, the watermark disclosure, and the replacement list.
- [`docs/screenshots/`](./docs/screenshots) - the captures used above.
- [`legacy/vanilla/`](./legacy/vanilla) - the original site, untouched.

---

## Licensing

- **Code** in this repository: © 2025 Morrow Coffee Co.
- **Fonts**: Inter © The Inter Project Authors, Fraunces © Undercase Type - both SIL
  Open Font License 1.1, self-hosted via `@fontsource-variable`.
- **React**, **Tailwind CSS**, **Motion**, **EmailJS browser SDK**: MIT.
- **Photography**: supplied by the site owner, cropped and optimised into JPEG + WebP.
  Provenance, watermarks and the two outstanding product mismatches are documented in
  [`docs/IMAGE_AUDIT.md`](./docs/IMAGE_AUDIT.md).

<div align="center">

© 2025 Morrow Coffee Co. · Made slowly. Served warmly.

</div>
