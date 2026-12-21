# Mobile audit — landing, trips, forms

Branch `migration/v2`, audited 2026-12-10. Viewports 320 / 390 / 430 px, iPhone UA, touch
emulation. Each page measured idle, through a 15-step scroll so GSAP ScrollTriggers fire, and in
interactive states (menu open, filter sheet, every Plan step).

**Tooling caveat:** this ran in Chromium. Playwright's WebKit needs ICU 66, which Fedora 44 does
not ship, so real iOS Safari was not exercised. Safari-specific behaviour below is reasoned from
the CSS, not observed — in particular the `100svh` + dynamic-toolbar interaction with GSAP pinning
is **untested**.

---

## Fixed

### 1. Page could be panned sideways into empty cream — root cause
`gpt_CampaignMotion.tsx:67` splits every `[data-campaign-display]` heading with GSAP `SplitText`
and animates `gsap.from(chars, { x: 100 })`. Until the tween lands, each character sits 100px
right of its final position. The home page absorbed this because `.gpt-home-main` has
`overflow-x: clip` (`app/globals.css:1647`); the trips and campaign pages had no such containment,
so the document genuinely widened (20px on `/campaigns`, 5px on a trip page, at 320px) and the
page could be dragged sideways.

Fixed by containing both page roots, matching the existing `.gpt-home-main` approach:
- `components/gpt_trips/gpt_TripsIndex.module.css` — `.page { overflow-x: clip }`
- `components/gpt_campaign_sales/gpt_CampaignSalesPage.module.css` — `.page { overflow-x: clip }`

`clip`, not `hidden`, because `.navWrap` is `position: sticky` and `hidden` would create a scroll
container and stop it sticking.

### 2. Dead space under two mobile sections
Both forced a full-screen box that the phone content does not fill, leaving a blank band.
- `app/globals.css:1651` — `.gpt-process { min-block-size: 100svh }` removed. The phone build
  shows one step at a time behind a picker, so the section is ~630px, not 844px. ~280px of dead
  cream removed. Nothing pins it on phones (the pin is gated to `min-width: 901px`).
- `components/gpt_StandardRecognition.module.css:131` — `min-height: auto` on mobile, overriding
  the base `100svh` at line 6. One promise shows at a time and "Who we work with" starts
  collapsed, so ~230px of dead green is removed. `gpt_standardMotion.ts:6` confirms "No pin here".

Home page height dropped 21553px → 16540px at 390px wide.

### 3. iOS zoomed the page when tapping a filter dropdown
iOS Safari auto-zooms on focus for any control under 16px and **does not zoom back out on blur** —
after which the page is wider than the screen and pans sideways. Both offenders were mobile-only
`<select>` elements in `gpt_TripsIndex.module.css`, now 16px:
- line 237 `.sort select` — was `.8125rem` (13px), inside `@media (max-width: 700px)`
- line 133 `.otherCountry select` — inherited `.875rem` (14px) from its label

The Plan form was already correct (`gpt_PlanFlow.module.css:68` sets `font: 400 16px/1.45` on
every field), which is why the enquiry flow never showed this.

### 4. Travel dates are now a date picker
`components/gpt_plan/gpt_DateRangeField.tsx` — inline calendar, tap once for a single day, again
for a range, plus a "Not decided yet" escape so early-stage leads are not blocked. Inline rather
than a popover, because a floating calendar is exactly the thing that overflows a phone viewport.
Applies to every path that used the free-text `timing` field; the campaign path keeps its fixed
departure dropdown. Past dates are disabled.

The answer is stored as the string the team reads in the enquiry email — `"12 March 2027"`,
`"12 March 2027 to 19 March 2027"` or `"Not decided yet"` — so the review step and email need no
special casing. Shared constants and `isValidTimingAnswer` live in `gpt_planConfig.ts` (no React)
so the client component and server validation cannot drift.

### 5. Newsletter is a real field
`components/gpt_NewsletterField.tsx` + `components/gpt_subscribe.ts` replace the old mailto pill.
**No database.** It posts to Resend's hosted contact list (`RESEND_AUDIENCE_ID`), which carries the
unsubscribe state marketing email legally needs; if that variable is unset it falls back to
emailing `TOP_NOMAD_FORMS_RECIPIENT` so a signup is never silently dropped. Reuses the existing
`RESEND_API_KEY`. Carries the same honeypot and per-process rate limit as `gpt_submitPlan.ts`.
An already-subscribed address reports success rather than leaking list membership.

**To finish setup:** create an Audience in the Resend dashboard and set `RESEND_AUDIENCE_ID`.

---

## Outstanding — not fixed

### Text below 13px
| File:line | Element | Size |
| --- | --- | --- |
| `gpt_ClosingInvitation.module.css:38` | `.footerBottom a` — "BACK TO THE TOP" | **11px** |
| `gpt_ClosingInvitation.module.css:37` | `.footerBottom p` — RC number, copyright | 12.5px |
| `app/globals.css` | `.gpt-menu-label`, `.gpt-process-label`, `.gpt-hr-eyebrow` | 11.2–12.2px |
| `gpt_PlanFlow.module.css` | `small`, `.privacy` | 11px |

11px uppercase at `.16em` tracking is the hardest to read. Suggest a 12–13px floor for labels,
14px for the footer legal line.

### Tap targets under 44px
`gpt_ClosingInvitation.module.css:30` — footer sitemap links are 32–41px **wide** (height is fine)
because they are `inline-flex` sized to their text. A `min-width: 44px` or horizontal padding
fixes it. The Plan header control is 108×40.

### `overflow-x: clip` has no fallback
Containment now leans on `clip` in seven places with no `overflow-x: hidden` backup on
`html`/`body` (`body` only sets `min-width: 320px`). `clip` needs Safari 16+; on iOS 15 and older
the declaration is dropped and computes to `visible`. Simulated: the home page gains 20px. Small,
but a one-line hardening if you still see iOS 15 traffic.

---

## Verified clean

- **0px horizontal overflow** and **0px touch-drag pan** on all six pages at 320 / 390 / 430,
  idle and after a full scroll.
- Interactive states clean: nav menu, mobile filter sheet, six country filters, long "other
  country" value, 50-character search, all four Plan steps filled and advanced.
- Date picker and newsletter field: 16px inputs, 44px targets, 0 overflow at 320 and 390.
- `npm run typecheck` passes. 22 unit tests pass (`gpt_resend`, `gpt_trips`).
- No console or page errors on any page.
- The blog carousel's wide track, the 140vw footer mark and the `.gpt-hr-mobile-rail` swipe strip
  are all intentional and correctly contained.
- Nav menu opens and closes correctly; it deliberately does not lock body scroll
  (`gpt_useNavigationMenu.ts:5`, "native page scrolling").

`components/gpt_trips/gpt_trips_http.test.mjs` has 3 pre-existing failures — confirmed identical
on a clean stash of this branch. It expects a production build on port 3156, not `next dev`.
