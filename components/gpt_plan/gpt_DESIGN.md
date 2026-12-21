---
name: "Top Nomad — Plan My Trip (route-local record)"
description: "Existing Direction B Journey Ribbon implementation at /plan; not a new global identity."
colors:
  cream: "#f6f3ed"
  ink: "#0b0b0b"
  savanna: "#505e38"
  muted: "#626258"
  line: "#cbc9be"
  error: "#8d3425"
  field-surface: "#fbf9f5"
  selected-row: "#e5e8de"
---

## Overview

Preserve **Direction B — Journey Ribbon**: one editorial planning conversation across seven request paths, not seven different interfaces. This source-derived record supplements, and does not replace, [the existing global world](../../.21st/DESIGN.md).

Authority: [approved implementation brief](../../../gpt_ProductFlowsToImplement/gpt_Plan-My-Trip/gpt_IMPLEMENTATION_BRIEF.md), [build notes](../../../gpt_ProductFlowsToImplement/gpt_Plan-My-Trip/gpt_BUILD_NOTES.md), and the current [flow](gpt_PlanFlow.tsx), [CSS](gpt_PlanFlow.module.css), [ribbon](gpt_JourneyRibbon.tsx), [fields](gpt_PlanFields.tsx), [contact](gpt_PlanContact.tsx), [configuration](gpt_planConfig.ts) and [Server Action](gpt_submitPlan.ts). Inherited tokens/font come from `site_v2/app/globals.css` and `site_v2/app/layout.tsx`.

Verification on 21 November 2026: production build/typecheck, 10 form tests and 8 production HTTP groups pass. After the user's layout rejection, isolated Chromium checked six sizes (1440×900 through 360×800), with screenshots compared to the approved boards. The initial 1366×717 chooser now fits one viewport, with a two-line question, seven choices, Continue and summary. Keyboard radios, field validation and stage focus pass; the reduced-motion full trip flow, Review/Edit, arrival/context handling and homepage CTA entry/focus pass. Evidence: workspace `gpt_plan_verification/gpt_verify_plan_visual.cjs`, `gpt_visual_after.json`, `gpt_after_*` captures. User acceptance, Firefox, exhaustive branch runtime coverage, normal-motion route-cover timing and live delivery remain pending. This is not business/user signoff.

## Colors

Cream and ink carry the page and reading hierarchy. Savanna marks progress, control accents, focus and primary-button hover. Muted text supports hints and upcoming stages; the line color separates ribbon and summary. Selected rows use a quiet tonal fill, with a checked radio and checkmark rather than color alone. Error text and invalid borders use the route-local error color; native fields use the lighter field surface. These are existing values, not additional global palette roles.

## Typography

Georgia, `'Times New Roman'`, serif supplies editorial questions, ribbon labels and review headings. Body, labels and inputs inherit the locally loaded Raleway variable font with Arial/sans-serif fallback.

- Main question: regular weight (400), `clamp(40px, 4.3vw, 64px)`, line-height (1.08), tracking (-.035em). Initial chooser uses `clamp(40px, 4vw, 58px)` with a (15ch) measure; mobile `clamp(32px, 8.9vw, 44px)` with line-height (1.09).
- Desktop ribbon labels (23px); mobile stage title (22px); review headings (27px desktop, 25px mobile).
- Support copy (17px desktop, 15px mobile); field labels (14px desktop, 15px mobile); native field text (16px).

## Layout

Latest explicit user correction: opening copy is placed over the existing grass photograph and
a cream readability wash. Desktop uses an unboxed (380px minimum) editorial field, not the old
separate 3:1 thumbnail. Mobile uses the same faint backdrop without adding layout height.
The summary is a restrained Savanna-tinted live brief with a serif heading, selected request type
and semantic Destination/Timing/Travellers values; known values use ink, undecided values stay
muted. Edit trip returns to the relevant first-stage details. It is never fixed over controls.

At 1366×717 the refined chooser still fits the viewport: Continue bottom (588px), brief bottom
(666.6px). Updated browser evidence includes green pixel samples at all four ribbon tips.
Review uses a dedicated action region with Send request on the right, stacked on mobile.
No email-draft primary/secondary action remains. Without the delivery key, Send request is disabled
and an honest unavailable message offers WhatsApp; Copy details remains a secondary recovery.

The canvas is capped at (1480px), with responsive horizontal padding `clamp(24px, 5.5vw, 88px)`. A compact logo/route-title/back-link header precedes progress. Desktop working content splits question/support and fields/choices into (.9fr / 1.1fr), with a plain summary rail below. Arrival instead pairs a large existing campaign/tour image with confirmation copy and actions. Review expands to full width; receipt remains a concise reading column.

The desktop header is (80px) and ribbon (60px). The initial chooser uses a viewport-aware minimum working height, centered reading groups and compact (52px) rows. At (761–1050px), the split narrows and fields become one column. At (760px and below), the horizontal ribbon disappears: vertical marker, question, support, full-width rows/fields, normal-flow actions, then summary. Chooser rows are (64px minimum) on mobile, not tiles or a carousel. There is no sticky summary over controls. Long field/review content is not clipped to fit a screen.

Decorative grass now fills the early-stage intro as an absolute background behind the text, using the original asset and a cream readability wash. Desktop intro padding is (28px) with a (380px) minimum field; mobile removes that minimum/padding and uses a faint shallow backdrop without adding height. No pointer events, raster edits or new imagery. It is hidden on mobile viewports at most (680px) high. See [asset provenance](../../../gpt_ProductFlowsToImplement/gpt_Plan-My-Trip/gpt_ASSET_PROVENANCE.md).

## Elevation & Depth

The route-local CSS uses no box shadows. Depth comes from cream/field/selected-row tonal differences, thin separators and masked imagery, not floating form cards or glass layers.

## Shapes

Primary and secondary actions are pills (999px radius). Inputs, notices and error summaries use restrained corners (6px); choice rows and arrival-image crops use (8px). Desktop ribbon segments use chevron geometry, with a clipped shared active plane. The mobile marker is a small outlined circle on a slim vertical line.

## Components

- **Shared flow:** complete trip, visa, campaign, tour, service, group and unsure paths all use exactly four stages: **Your trip → What you need → Contact → Review**. Branch configuration changes relevant fields, not the shell. Back/Edit retain answers; context-keyed drafts stay in memory for up to eight contexts and clear on refresh/tab closure. No account or durable storage is implied.
- **Desktop ribbon:** four equal, stable semantic buttons with `aria-current="step"`, completed checks and future-stage disabling. One `aria-hidden` shared plane is exactly one quarter of the ribbon; GSAP's `xPercent: stage * 100` moves it over (.48s) with `power3.inOut`. A fixed (30px) tip extends to the chevron boundary instead of being compressed by scaleX. The last stage has a flat terminal edge. No per-frame width/height animation or accessible-text duplicate. Forward/Back moves the same plane; same-stage choice/arrival changes do not advance it.
- **Mobile progress/list:** `1 of 4`, stage title and instruction sit beside a vertical line. Its marker uses `translateY(stage * 14px)` over (480ms); desktop chevrons are not compressed into mobile. Choice rows are native labelled radios; an arrow becomes a checkmark when selected. Fine-pointer hover moves the arrow (4px) over (220ms).
- **Content motion/focus:** outgoing content fades and moves (-8px × direction) over (.13s); after state commit, incoming content settles from (12px × direction) over (.36s). Back reverses direction. Transition locking prevents duplicate moves; timelines are killed on replacement/unmount. The incoming heading receives programmatic focus after movement, not autofocus on initial entry. Route entry/exit uses the existing shared page transition; internal stages do not invoke it.
- **Native controls/errors:** text, email, tel, number and date inputs, selects, textareas, checkboxes and radios retain visible labels; grouped choices use fieldsets/legends. Name/email/tel autocomplete and numeric/tel input modes are supplied where appropriate. Phone appears for WhatsApp/Phone; request-contact permission is required and is not newsletter consent. Validation runs on Continue and applicable field blur, not every keystroke. Inline errors use `aria-invalid`/`aria-describedby`; an alert summary appears and the first invalid control is focused. Forward jumps and all outward review handoffs revalidate.
- **Focus/reduced motion:** interactive controls use a visible Savanna outline (2px, 4px offset); choice-row focus uses a (2px) offset. A common live status announces stage changes on both layouts. Reduced motion commits content immediately, sets ribbon duration to zero and removes CSS transitions, preserving focus, errors and announcements. Stage focus and the reduced-motion complete trip path have Chromium coverage; assistive-technology and Firefox testing remain pending.
- **Review/receipt:** three editable groups cover journey, requested support and contact. Provider acknowledgement alone enables a request-reference receipt, not a booking confirmation. Send request replaces the email-draft action. Without delivery configuration, the submit button is disabled with an explicit unavailable state and WhatsApp recovery; copying remains secondary. Delivery errors preserve answers. Live email was not tested; provider tests use stubs. Delivery needs `RESEND_API_KEY` and a verified sender; the per-process limiter is not distributed protection.

## Do's and Don'ts

- Do preserve Direction B, native controls, the four-stage model and mobile vertical-marker/list composition.
- Do keep existing imagery decorative or context-specific, with the grass image's empty alt text and existing arrival-image descriptions.
- Don't merge in alternate concepts, invent a global identity or resolve the unapproved second canonical text-reveal variant.
- Don't imply availability, visa eligibility, payment, secure documents, portal persistence or booking confirmation; `/apply` remains separate.
- Don't treat source checks or the scoped reviewer verdict as screenshot, accessibility-runtime or visual approval. Leave global design files, handoffs and implementation-status records to their owner.
