# Owner approvals

Everything below is a gate. The branch is delivered for review; none of it is
merged, deployed, or published without explicit owner sign-off.

| #   | Item                                       | What's waiting                                                                                                   | Where                                                  |
| --- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | **Merge the PR**                           | Review of this branch; unit, build and e2e (desktop + mobile) all pass locally — see `docs/HANDOVER.md`          | GitHub PR                                              |
| 2   | **Deploy**                                 | Deployment target + domain decision; live experience changes                                                     | hosting                                                |
| 3   | **8 proposed drinks**                      | Approve/reject each recipe and set its price                                                                     | `docs/MENU_PROPOSALS.md`, `src/data/menuProposed.ts`   |
| 4   | **Seasonal drop**                          | On/off + which verified products rotate                                                                          | `src/data/seasonal.ts` (`SEASONAL_DROP.active`)        |
| 5   | **Journal voice & dates**                  | 4 original brewing notes — approve voice, adjust publish dates                                                   | `src/data/journal.ts`                                  |
| 6   | **EmailJS credentials**                    | Service/template/public keys, or keep demo mode (site says so honestly)                                          | `.env` — see `docs/EMAIL_SETUP.md`                     |
| 7   | **Newsletter provider**                    | Currently demo mode ("nothing was sent" receipt). Connect a list or leave it                                     | `src/services/form.service.ts`                         |
| 8   | **Legal pages**                            | `/privacy` and `/terms` are accurate drafts written from real site behaviour — have a lawyer's eye before launch | `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx` |
| 9   | **Concept photography**                    | 9 AI-generated images (8 concepts + First Light's iced coffee) — accept or replace with real photos              | `docs/IMAGE_AUDIT.md`                                  |
| 10  | **Product photos flagged "photo pending"** | Vanilla Cloud (matcha photo) and Burnt Honey Cake (tray photo) remain mismatches by design                       | `docs/IMAGE_AUDIT.md` §4                               |
| 11  | **Image-mismatch badges**                  | Keep the honest "photo pending" chips visible or resolve the photos                                              | menu cards                                             |

## Explicit non-actions (standing rules)

- Do **not** merge without approval (item 1).
- Do **not** publish unverified business facts — prices, hours, allergens,
  availability and awards are only what `src/data/` already carries.
- Do **not** activate a proposal by editing its price in place; move it to the
  verified catalogue (see `docs/MENU_PROPOSALS.md` checklist).
- Do **not** force-push, rewrite history, or delete original branches.
