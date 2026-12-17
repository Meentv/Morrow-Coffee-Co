# Client handover & acceptance

Everything the site needs to go live, what has already been verified, and the
short list of decisions only the owner can make. Written for a hand-off: work
top to bottom, tick each box, and keep this file with the project.

> **Where things stand** — the build is complete and every automated check
> passes in the development environment. The site is **not deployed** and is
> **not connected to real email**: both need the owner (items 1–3 below).

---

## 1. What was verified in this environment

Run from the project root (or inside the `web` container). Results from the
current `final-client-handover` branch:

| Check                    | Command             | Result                                       |
| ------------------------ | ------------------- | -------------------------------------------- |
| Type safety              | `npm run typecheck` | passes, no errors                            |
| Lint                     | `npm run lint`      | 0 errors, 0 warnings                         |
| Unit / integration tests | `npm test`          | 27 files · 257 tests · all passing           |
| Production build         | `npm run build`     | succeeds; largest chunk 644 kB (209 kB gzip) |
| End-to-end (Chromium)    | `npm run test:e2e`  | 20 tests · desktop + Pixel 7 · all passing   |

The end-to-end run exercises the real production bundle: browse → search → add
to basket → change quantity → reload (basket persists) → checkout → delivery
address validation → place order, plus every route's title/`h1`, the concept
"cannot be bought" rule, keyboard search, mobile navigation, deep-link filters,
horizontal-overflow checks at 320 px, and the newsletter and kitchen forms.

The e2e suite needs a browser once per machine:

```bash
npm run test:e2e:install   # downloads Chromium
npm run test:e2e           # builds, previews and runs the spec
```

On a bare Linux container the browser also needs its system libraries
(`npx playwright install-deps chromium`); on a normal desktop this is automatic.

---

## 2. Go-live checklist (owner)

These are the only things standing between this branch and a live site. Detail
for each decision is in [`OWNER_APPROVALS.md`](./OWNER_APPROVALS.md).

- [ ] **Deploy target + domain.** Pick Vercel, Netlify, or any static host
      (§3). Decide the canonical domain (with or without `www`).
- [ ] **Email delivery.** Create the EmailJS account and the three IDs, then set
      them in the host's environment (§4 and [`EMAIL_SETUP.md`](./EMAIL_SETUP.md)).
      Until then every form runs in clearly-labelled **demo mode** and sends
      nothing.
- [ ] **`VITE_SITE_URL`.** Set it to the final origin (no trailing slash) so
      canonical URLs and absolute social images are emitted.
- [ ] **Legal pages.** `/privacy` and `/terms` are honest drafts written from the
      site's real behaviour — have them reviewed before launch.
- [ ] **Photography sign-off.** Nine AI-generated images and two product photos
      flagged "photo pending" — accept or replace
      ([`IMAGE_AUDIT.md`](./IMAGE_AUDIT.md)).
- [ ] **Menu proposals.** Approve or reject the eight concept drinks; none can be
      bought until promoted ([`MENU_PROPOSALS.md`](./MENU_PROPOSALS.md)).
- [ ] **Newsletter list.** Optional — connect a provider or keep the honest
      "nothing was sent" demo receipt.

---

## 3. Deployment

The site is a static build (`dist/`); there is no server to run.

```bash
npm ci
npm run build      # → dist/
npm run preview    # check the production build locally on :4173
```

**Vercel** — `vercel.json` is committed (SPA rewrite + immutable asset caching):

```bash
npx vercel --prod
```

**Netlify** — `netlify.toml` is committed (`/*` → `/index.html`, 200):

```bash
npx netlify deploy --build --prod
```

**Any other static host** — upload `dist/` and configure a catch-all rewrite to
`/index.html`. Without it, refreshing a deep link such as `/menu/honey-oat-latte`
returns a 404 from the host.

Set environment variables in the host's dashboard, never in a committed file.
`VITE_`-prefixed values are public by design — never put a secret in one.

---

## 4. Post-deploy acceptance (run on the live URL)

Five minutes, on a phone and a desktop:

1. **Home** — the film plays once, the headline and both buttons sit legibly
   over it, and the page settles on the finished cup. With reduced motion on,
   the still poster shows instead.
2. **Menu** — filters and search work; a product card opens its detail page;
   a concept drink shows "Price on approval" and cannot be added.
3. **Basket** — add two items, reload the page, and the basket is still there.
4. **Order** — checkout blocks an empty basket; "Local delivery" demands an
   address; a valid request reaches the success screen. **With real EmailJS
   keys**, confirm the email actually arrives.
5. **Kitchen / Contact** — submit each form once and confirm the receipt (and
   the email, if configured).
6. **Deep link** — open `/menu?cat=coffee` directly and refresh; it must render,
   not 404.
7. **Legal + 404** — footer Privacy/Terms open their own pages; a made-up URL
   shows the site's 404.

If any item fails, note the page, the device, and what you saw — that is enough
to reproduce it from the spec.

---

## 5. Where content lives

| To change…                    | Edit                                                   |
| ----------------------------- | ------------------------------------------------------ |
| Menu items, prices, allergens | `src/data/menu.ts`                                     |
| Proposed (unbuyable) drinks   | `src/data/menuProposed.ts`                             |
| Coffee beans, sizes, grinds   | `src/data/beans.ts`                                    |
| Journal articles              | `src/data/journal.ts`                                  |
| Seasonal drop on/off          | `src/data/seasonal.ts`                                 |
| Hours, address, phone, email  | `src/lib/constants.ts`                                 |
| Privacy / Terms copy          | `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx` |

Prices are stored in **cents** and formatted at render time, so `550` renders as
`$5.50`. Business facts (hours, allergens, availability) must come from the owner
— nothing is invented.

---

## 6. After handover

- `npm ci && npm test` before any future change; the suite covers the cart,
  money maths, form schemas, search, favourites, the customiser and every route.
- Dependency updates: run `npm outdated`, update one major at a time, then
  `npm test`, `npm run build`, `npm run test:e2e`.
- The original vanilla site is preserved untouched in `legacy/vanilla/` for
  reference; it is not part of the build.

---

## Sign-off

| Item                        | Owner | Date |
| --------------------------- | ----- | ---- |
| Deployment target + domain  |       |      |
| EmailJS keys configured     |       |      |
| Legal pages reviewed        |       |      |
| Photography + menu approved |       |      |
| Live acceptance (§4) passed |       |      |
