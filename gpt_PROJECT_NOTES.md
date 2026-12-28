# GPT: Top Nomad Site V2

## Mobile composition follow-up

Founder screenshots reopened the earlier phone review. The revised phone sequence uses one cream
Journey-to-Tours stage with larger connector labels, the shared THERE photograph and a closer arc.
People uses a short changing stage with direct reason selection. Process panels overlap and recede
as the next step arrives. Campaign controls are beside the chooser, Trips restores its introduction,
and Plan has a full-width Continue action with a persistent mobile header. See the follow-up at the
top of `gpt_mobile_verification/gpt_MOBILE_VERIFICATION_REPORT.md` for the current evidence.

## Mobile implementation and review handoff, 8 December 2026

Responsive repairs are implemented and verified in isolated Chromium viewport/touch emulation.
Ready for the founder's final visual review before any push. No commit, push or deployment.
No v1 source, production image assets or `website_advance` files were changed.

Authoritative evidence and limitations:
`gpt_mobile_verification/gpt_MOBILE_VERIFICATION_REPORT.md`.
206 viewport captures cover 360×800, 390×844, 430×932, 820×1180, 1366×768, 1440×900 and
844×390 landscape. Focused reports contain 81 passing scenarios; build/typecheck and 85 existing
regression checks pass. Matrix captures are supplemented by the final `gpt_media_*` repair captures.

Fixed navigation anchors and menu focus/inert behavior, Whole Journey's missing reading heading,
16px service copy/contrast, excessive phone pin travel, resize cleanup and static fallback geometry,
Trips' double header allowance, People rail readability/closing space, late FAQ row visibility,
Plan's country-array summary, native sales/form route-cover bypasses and Plan origin restoration.
Responsive image hints now account for portrait cover height, avoiding undersized hero/People
resources. Journey intro playback is scoped to its visible intro; Africa sources switch on breakpoint
change. The desktop panorama reciprocal-scale correction, assigned arcs/burns, galleries, autoplay
cadences, Journey Ribbon, qualification and founder commercial/legal/currency data remain.

All three sales pages, six galleries and seven Plan branches were checked. Browser tests block
enquiry POSTs; server delivery/qualification regressions use mocks. No real emails or WhatsApp messages.
Physical devices, Safari/Firefox, live delivery, deployed geolocation/analytics and final content
signoff remain open. Historical desktop Process acceptance is not granted by this pass.
The temporary preview is stopped. The workspace root/site_v2 do not expose a usable Git repository;
v1 has its own repository. No Git mutation was attempted.

## Generated Whole Journey panoramas, 7 December 2026

Supersedes the earlier December 7 2:1 crop treatment below. The user's explicit request to generate
and install authorizes these images despite the earlier prompt-only instruction. Built-in image
generation produced new desktop BEFORE/BETWEEN panoramas and an expanded THERE master; no API/CLI.
All assets are copied into the workspace, native PNGs preserved in `../gpt_generated_journey_bands/`,
runtime quality-90 WebPs in `public/images/`. Next Image uses allowed quality 86. Mobile retains
its existing separately composed assets; no v1 changes.

THERE's band panorama is an exact crop of the same master used by the expanding frame and tour
card. Native crop metadata and uniform photo fitting replace the 2:1 assumption. After the user
reported stretching, independently interpolated inverse scales were replaced by actual reciprocal
frame scales on every master timeline update. This preserves image proportions during forward,
reverse and direct-seek motion, not only at endpoints. Emil's motion/transform guidance informed
this correction. The existing entry, reading beat, exit timing and arc remain; no new effect or pin.
The copy veil is narrower, so the photographs retain more presence.

Exact code: `components/gpt_journeyToursData.ts`, `components/gpt_JourneyActsSection.tsx`,
`components/gpt_CuratedToursSection.tsx`, `components/gpt_JourneyToursExperience.tsx`,
`components/gpt_journeyImageFit.ts`, `app/globals.css`. Tests:
`../gpt_refinement_verification/gpt_verify_refinements.cjs`.
Actual prompts, references, asset sizes, native dimensions and limitations:
`../SectionsToImplement/gpt_03-04_Three-Acts-to-Curated-African-Tours/gpt_GENERATION_RECORD_2026-12-07.md`.

Typecheck, production webpack build and 37 regression tests pass (10 refinement/geometry,
17 Trips, 10 campaign requests). Browser visual acceptance remains pending, as does dedicated
mobile review. No browser launched, no other browsers/servers closed, no commit/push/deployment.

## Founder first-iteration fixes, 3 December 2026

Authority and complete check/file list: `../gpt_first_iteration_fixes/gpt_IMPLEMENTATION_STATUS.md`.
Trips and sales now use founder-confirmed 2027 windows, ₦6.5m pp, full payment 31 December 2026,
inclusions and visa-refusal refund terms. Instant country/region/budget filters, new-country demand
recovery, localized whole-number currency and form-first enquiries are connected. The new Trips
FAQ is v1 ONLY; no China offer section was added. Existing galleries remain.

Plan retains its four stages, ribbon, motion and `gpt_PlanFlow.module.css` unchanged. Added core
qualification inside existing questions, one-to-three country search, localized budget selection/
review, valid-error clearing and server-checked WhatsApp continuation. Full/single-destination
campaign context is retained. Missing email delivery is explicitly reported, not a fake receipt;
qualification no longer depends on whether a Resend key is configured. Network failures retain
answers for retry. Old notes below saying sending is disabled or there is a direct unqualified
WhatsApp fallback are historical and superseded.

Build/typecheck, regression and read-only production HTTP checks pass. No browser automation,
image generation or real email/WhatsApp send. Visual/mobile acceptance, Vercel preview, real inbox
and GA4 verification remain pending. No commit, push, merge or deployment.

Created: 7 November 2026.

## Trips collection and current packages, 23 November

Implemented the selected Departure Edit at `/campaigns`, with `/trips` redirect and three real
package detail/gallery pairs. All prices are ₦6.5 million per person. Search, country/region/budget,
stable sorting, query-backed filters, empty-state recovery, two-column mobile catalogue CSS,
destination-only separate quotes and WhatsApp planning are included. The exact homepage color
logo is the sales hero's sole home control; explicit All trips / Back home and archive notices
are removed. Homepage Trips navigation and first spotlight now use current package data.

Public slugs contain no invented year. Month windows, exact-date/availability qualifications and
optional commercial terms prevent leakage of the old December price/deposit/deadline. Gallery
tiles use actual distinct assets and accurate ratios, with generated-image provenance retained.
Catalogue query/scroll/source-focus and gallery-source snapshots extend the existing quick
white-mark page transition; the homepage loading and burn animations are unchanged.

Typecheck/build, source/SSR, return-scheduler regression and production HTTP checks pass. No new
browser run: desktop/mobile visual approval, gestures and route-return feel remain pending.
See `../gpt_CampaignCollectionToImplement/gpt_Trips-Index/gpt_BUILD_VERIFICATION.md` for exact files.

## Homepage route-cover latency, 21 November

Removed Journey/Tours' image-load measurement gate, so lazy images cannot delay scroll geometry
and home returns by 3s. Route font waiting is capped at 250ms; first-viewport returns do not wait
for distant pin owners. Deep return position preservation remains; setup failure fallback is
1800ms inclusive of font wait. Six actual-provider scheduler tests and existing transition/
refinement/blog checks, typecheck/build pass. These are not real-browser timings; no browser run.
See `../gpt_plan_verification/gpt_PAGE_TRANSITION_NOTES.md` for exact scope and limitations.

## Homepage screenshot refinement, 21 November

Whole Journey phrase centers before dispersing, with measured skew-corrected label placement and
non-shrinking arrow gaps. Campaign heading enlarged, desktop controls lowered 24px, Play/focus
deadlock corrected. Blog pause/play removed. Typecheck/build and 34 source/SSR checks pass; new
browser geometry/motion verification and mobile approval remain pending. Exact files, behavior
and limitations: `../gpt_refinement_verification/gpt_REFINEMENT_NOTES.md`.

## Plan My Trip form, 21 November

Hydration repair: all native form/ribbon controls use `gpt_PlanButton.tsx` with autocomplete off.
Initial state is context-only; cached drafts restore after hydration and persistence waits for that
restore. Build/typecheck, 13 form tests and 9 production HTTP/SSR groups pass. No new browser
automation or visual/motion change. Firefox disabled-state restoration is inferred, not reproduced.

Latest screenshot correction: exact chevron fill using an unscaled quarter-width moving plane;
opening text over the existing grass with a cream readability wash; tonal live trip brief; Review
has a dedicated Send request action (desktop right/mobile full width). No email-draft action.
RESEND_API_KEY remains absent, so sending is disabled with a visible WhatsApp recovery notice.
Build/typecheck, 11 form tests, 8 HTTP groups and six-size browser checks pass, with all four tips
pixel-tested. User acceptance and real delivery pending. Desktop 1366×717 chooser still fits.

Trust reveal timing is shortened without changing its composition or Venetian mechanism: heading,
recognition and image start independently; image total ~1.02s desktop/~0.8s mobile, no intro gate.
Owned browser timing tests and screenshots are in `../gpt_section08_verification/`. The existing
burn handoff, hero loader and section holds are unchanged; this is not broad mobile approval.

User requested the approved Journey Ribbon build. `/plan` is implemented with seven request paths
inside one four-stage shell. Homepage Plan My Trip CTAs, footer Enquire and existing tour CTAs now
lead there using the established route transition. The homepage loader and reveal timelines were
not changed. Public `/plan` is a rewrite through the existing dynamic route adapter, preserving
the mandatory `gpt_` naming rule for all newly authored files/folders.

Native fields, conditional support/contact questions, Back/Edit, validation, focus recovery,
preselected campaign/tour arrival and context-keyed in-memory drafts are implemented. Optional
Resend Server Action uses the old site's real sender/recipient; without a configured key, Review
honestly disables Send request with WhatsApp/copy recovery, not a fake received request. The older
email-draft action is removed. No live email delivery was tested.

Typecheck/build, 10 form tests and 8 production HTTP groups pass. Independent source fixes were
applied. Following the user's screenshot rejection, chooser proportions were corrected to the
approved boards and verified in isolated Playwright Chromium at six desktop/mobile sizes.
At 1366×717, Continue ends at 596px and summary at 668.4px, with all seven choices visible.
Keyboard selection, validation and stage focus pass; reduced-motion complete-trip Review/Edit,
arrival/context handling and homepage CTA entry/focus pass. Reports/captures are in
`../gpt_plan_verification/`. User acceptance, Firefox, exhaustive branch coverage and normal-motion
route-cover timing remain pending. Exact files, delivery setup and limitations:
`../gpt_ProductFlowsToImplement/gpt_Plan-My-Trip/gpt_IMPLEMENTATION_BRIEF.md` and `gpt_BUILD_NOTES.md`.
The old application and website_advance were not modified. `/apply`, accounts, uploads and payment
are outside this build. Existing Section 06 and broader mobile review status remain unchanged.

Console fixes: Blog buttons use autocomplete off to prevent Firefox restoring enabled/disabled
state before hydration; initial React/server disabled states remain identical. Loader mark now
declares its actual 512×529 ratio and 44px responsive size without timeline changes. Nine blog
source/production checks pass. Firefox-specific root cause is inferred, not browser-reproduced;
MetaMask stream logs originate in the extension.

## Subsequent loading, reveal and performance fixes, 21 November

Targeted source and isolated Playwright regression pass completed. Fixed the temporary hero reload
regression that left colored wipe layers covering the title. Fresh/top reload retains the existing
loader and text wipe; deep reload and gallery return bypass it safely. Actual responsive image is
observed instead of downloading its original twice. Hero WebGL now draws only on updates, pauses
offscreen/hidden work, and no longer resizes every scroll. People media uses optimized lazy sources
and caches settled strip state. Compact desktop closing bridge replaces the oversized blank tail.
Process has one desktop image-state owner, synchronized panel/rail state, entry-timed first photo
and final scroll restoration after pin setup. Burn choreography itself is unchanged.

Typecheck/build and 15 source tests pass. Final desktop browser pass: 25 checks, no page errors or
failed requests; hero fresh/reload/mobile/reduced, four deep reload states and performance probes
also pass. Sampled initial image bodies ~15.5MB → ~0.16MB, offscreen burn draws → zero.
Evidence and exact implementation/remaining limits: `../gpt_burn_verification/gpt_PERFORMANCE_NOTES.md`.
This does NOT mark Section 06 user-approved, dedicated mobile complete, or historic resize work done.
Historical pending-browser notes below are superseded only for this explicitly recorded test scope.

## Latest homepage changes: blog, order and hero-style handoffs

21 November. Campaign Spotlights moved directly after Hero/Africa, before JourneyToursExperience.
Blog follows FAQ, before closing. Packages keep their historical numbers. Three old JOURNAL previews
are preserved exactly, including byte-identical local image copies; no fake article or archive links.
`gpt_BlogSection.tsx`, its module, `gpt_blogInteraction.ts` and `data/gpt_blogPosts.ts` implement the
supplied image/copy/next-image-peek composition. One track, 3800ms cadence, 640ms eased movement,
Previous/Pause/Next, touch navigation, pause on interaction/offscreen/hidden tab. Mobile stacks each
preview's image and copy while retaining the next edge; reduced motion becomes three static entries.

`gpt_SectionHandoffs.tsx`, its module and `gpt_sectionHandoffState.ts` reuse the existing hero FBM
shader at People → Process and Standard → FAQ. The optional draw-on-update renderer mode leaves
the hero default unchanged. Finite native-scroll cover/release, CSS fallback, no extra pin, reversible
and reduced-motion-safe. Stale Process → Campaign and Campaign → Standard coupling removed.
The service promise on cream now uses ink, without white-text shadows.

Typecheck/build and source/production tests pass. Browser visual review was NOT RUN under the
current approval rule. Current mobile/transition timing and relocated gallery return need dedicated
review. Section 06 remains NOT DONE; the older ending-resize regression is still unresolved.
See `gpt_blog_verification/gpt_IMPLEMENTATION_NOTES.md` for the full file/verification record.

## Latest Section 08 selection and screenshot corrections

The selected Trust Chapter Dossier is preserved in
`../gpt_final_design_references/gpt_standard_trust_dossier_selected.png`.
Live code now uses a full-viewport Savanna field, centered heading, left recognition, complete
central 4:3 welcome photo and right promises. Institution names have a large, heavier, light-gold
highlight. This supersedes the baseline and the three unselected prompt options below.

Mobile density is reduced through normal flow, larger group spacing, 24px gutters and 16px/1.65
body copy. Heading/promises/recognition/photo order remains, but is not squeezed into one screen.
The single-column breakpoint is 1100px. Mobile promises reveal on their own viewport entry;
desktop recognition no longer waits for image completion. Existing strips and shared holds remain.

Latest explicit instruction: remove `Where next?` from BOTH standard and FAQ. It now appears only
as the Section 09 heading. Removed the obsolete FAQ handoff markup, styles, tween and closing
selector. FAQ ends in normal flow with its existing closing-window entrance downstream.

Typecheck/build pass; four Dossier source/production-HTML tests and four FAQ tests pass.
Browser visual/interaction review was NOT RUN for this pass. Old captures are historical, not
approval of this layout. Section 06 and the previous ending-resize regression remain open.

## Latest addition, 21 November: FAQ after the standard

Added `gpt_FAQSection.tsx`, `gpt_FAQSection.module.css`, `data/gpt_faqs.ts` and
`gpt_faq_verification/gpt_verify_faq.cjs`. It follows the user's rounded accordion screenshot,
not the original site's presentation. The original site's six questions and answers remain,
except its obsolete claim that nothing else on the site has a fixed price. First item open,
native single-open grouping, keyboard focus, stacked mobile, reduced-motion/static fallbacks.

`Where next?` has moved from Section 08 to FAQ exit. Standard motion no longer references that
removed element; closing motion now targets `[data-closing-handoff]`. Disclosure resizing refreshes
the closing/hold measurements. No FAQ pin or input interception. Removed the extra `id="top"`
on main, leaving the existing hero anchor as the single top destination.

Typecheck/build and four source/production-HTML tests passed. Browser review not run for this
request; visual approval remains pending. See `gpt_faq_verification/gpt_IMPLEMENTATION_NOTES.md`.
The Section 08 redesign proposals remain unselected and Section 06 remains NOT DONE.

## Latest review, 21 November: Section 08 sketch gate

The user requested a new seeded composition study for the standard/recognition chapter.
Live Section 08 is unchanged. Three unselected prompt-only directions and exact reference
attachments are in `../SectionsToImplement/gpt_08_Top-Nomad-Standard-Recognition/gpt_02_standard_redesign_sketch_seeds.md`.
Recommended first run: BLOCK 0 + A, The Welcome Frame. A natural welcome photo in a Savanna
architectural field, not a photo tint, is proposed. No image generation or new UI implementation.

Section 09/footer and shared short 07–09 holds have been built. Latest user overrides are an
edge-to-edge full-viewport closing and an old-site social-led footer at approximately 75svh desktop.
Production build/typecheck pass and desktop geometry checks passed, but the longer browser suite
stopped at resize readiness. Final mobile and gallery-return regression remain incomplete.
Read the Section 09 brief and `../gpt_section09_verification/gpt_browser_report.json`; do not infer
approval from older captures. Email planning/newsletter links are honest fallbacks, not backends.
User priority moved to Section 08 sketches. Section 06 remains NOT DONE.

This folder is the isolated home for the new Top Nomad build. It does not modify or depend on the
existing `topnomad-site` implementation. The existing site remains intact until the user explicitly
authorises replacement.

Current inputs:

- Selected hero board: `../gpt_final_design_references/gpt_hero_editorial_overlap_final.png`
- Selected Africa board: `../gpt_final_design_references/gpt_africa_film_concept_final.png`
- Landing-page structure: `../gpt_landing_page_structure.md`
- Mandatory motion system: `../gpt_MOTION_DESIGN_SYSTEM.md`
- Production desktop hero: `public/images/gpt_hero_environment.webp`
- Production mobile hero: `public/images/gpt_hero_environment_mobile.webp`

Image-generation policy is prompt-only. The existing hero assets remain historical authorised
outputs, not continuing permission to generate or edit images.

## Hero build

- The selected Editorial Overlap hero is implemented in the new Next.js build.
- The entrance adapts the local “Hero Reveal: ASCII Preloader Wipe” reference.
- Generic loader blocks were replaced with the real Top Nomad logo mark.
- The brand-colored wipe resolves directly into the photoreal hero scene.
- Navigation, headline, supporting copy and the pill CTA reveal in sequence.
- Motion is skipped for visitors who prefer reduced motion.
- The hero uses Raleway and the Top Nomad palette, with no panel behind the copy.
- The header uses the complete horizontal color logo lockup.
- The approved sketch is authoritative for layout: navigation stays grouped at upper right and the
  copy stays in the upper-left third. No added kicker or CTA icon treatment.
- The headline uses the reference animation's paired terracotta/cream block reveal after the
  bottom-left conic preloader wipe.
- The loader uses four distinct complete logo marks with the loading label immediately beneath them.
- The wipe reveals the photographic hero directly; there is no full-screen ASCII holding state.
- Navigation has a faint cream backing for contrast over the architectural roof.
- The primary CTA uses an interruptible terracotta fill sweep on hover and a subtle press scale.
- Desktop navigation expands horizontally from the burger using a clip-path reveal; the dropdown is
  reserved for mobile.
- Mobile keeps the environment full-height and places copy directly in the lower-left negative
  space without a card or solid cream section.
- Web mobile asset: `public/images/gpt_hero_environment_mobile.webp` (approximately 227 KB).

## Africa section build

- The selected direction is implemented as a contained mid-page film chapter rather than a second
  hero.
- The hero is consumed by the same scroll-driven FBM noise shader used by the supplied Codegrid
  reference. The cream erosion field rises from the bottom, fully removes the hero, then clears to
  reveal the Africa film beneath it.
- The section uses the supplied real Africa footage in responsive desktop and portrait versions,
  with matching lightweight poster images for the first paint.
- There is no player chrome: no play, pause, timeline, sound, timestamp or fullscreen controls.
- Playback is muted, looping and limited to the time the film is near the viewport.
- The hero destruction, film settling and copy entrance are separate scroll phases. The copy remains
  hidden until the transition has completed and the film has had time to breathe.
- The restored “Our deepest ground” heading leads a deliberately narrow, large-type narrative with
  roughly three to four words per desktop line. It behaves like scroll-scrubbed film credits: the
  block enters below the frame, travels upward continuously without stopping, and exits through the
  top. Individual lines reveal in sequence while the whole block keeps moving.
- The hero handoff and Africa chapter share one continuous video element; there is no duplicate film
  or cream gap between transition and settled state.
- Reduced-motion visitors receive the static poster and settled copy with no scroll-scrubbed
  transition.
- Desktop film: `public/video/gpt_africa_film_desktop.mp4`.
- Mobile film: `public/video/gpt_africa_film_mobile.mp4`.
- Unified hero-to-Africa experience: `components/gpt_HeroAfricaExperience.tsx`.

## Sections 03 / 04 build, "Journey in Three Acts" to "Curated African Tours"

- Built from the approved build spec `gpt_SECTION_03_04_BUILD_SPEC.md`, itself derived from the
  selected boards `gpt_01_selected_three_acts_section.png` and `gpt_02_selected_exit_to_tours.png`
  and the implementation brief in
  `SectionsToImplement/gpt_03-04_Three-Acts-to-Curated-African-Tours/`.
- One coordinating client component, `components/gpt_JourneyToursExperience.tsx`, owns measurement
  and a single master GSAP timeline driven by one scrubbed `ScrollTrigger` (no `pin: true`; the
  existing sticky-stage pattern from the Africa handoff is reused instead of a pin-spacer).
- Presentational markup lives in `components/gpt_JourneyActsSection.tsx` (Section 03, BEFORE /
  BETWEEN / THERE bands) and `components/gpt_CuratedToursSection.tsx` (Section 04, inherited leading
  card plus the arc). Placeholder tour data lives in `components/gpt_journeyToursData.ts`.
- Production assets: `public/images/gpt_before_home_desktop.webp`,
  `gpt_before_home_mobile.webp`, `gpt_between_flight_desktop.webp`,
  `gpt_between_flight_mobile.webp`, `gpt_there_traveller_desktop.webp`,
  `gpt_there_traveller_mobile.webp`.
- On desktop, the connected `BEFORE -> BETWEEN -> THERE` statement is the same set of elements as the band
  labels: the labels are parked at the connector-slot position via a measured delta/scale
  transform, then released into their band positions. The connector slot text itself stays an
  invisible measurement ghost in the desktop pinned scene (only the band labels are ever seen
  moving). On mobile, the vertical connector is a real animated entrance; under reduced motion it
  is the same real statement in static document flow.
- THERE's photograph is one `<img>` throughout its whole journey: band position -> destination
  window -> leading tour card. Its frame element is transformed with a measured-rect mapping
  (`mapRect`), and its inner image wrapper carries the exact inverse scale so the photograph never
  distorts while its frame's aspect ratio changes.
- Card zero is the only inherited card. Its identical card image remains behind the live THERE
  frame until their measured frames align, then the two layers crossfade without a positional jump.
  On mobile and under reduced
  motion, where the shared-element travel never runs, card zero renders its own copy of the THERE
  photograph with `alt=""` and `aria-hidden="true"`, since the THERE band above it already carries
  the described photograph.
- Cards one through four use all four approved old-site Curated Tours photographs. Together with
  card zero they travel the reference's polar arc (`x = R sin(a)`, `y = R (1 - cos(a))`,
  `rotation = a * 180 / PI`) under one shared base angle. The inherited card is held alone first,
  but never expands. The fifth and final card expands with its photograph attached to the card,
  avoiding both per-frame layout animation and the blank cream surface caused by counter-scaling
  an independent media layer. The visible curved rail was explicitly rejected and is absent.
- The default, unconditional CSS renders the fully settled composition in normal document flow with
  no pin and no absolute stacking; the sticky stage, absolute section stacking and absolute
  arc-card centering are gated behind `.gpt-jt-root[data-motion="on"]`, set imperatively once the
  GSAP build succeeds, so a page with no JS still shows every band, the closing promise and the
  tour cards, fully readable, in order.
- Mobile Section 03 follows the selected board as a compact editorial stack inside a short phone-
  specific pin. The existing Africa film carries the introduction; `BEFORE`, `BETWEEN` and `THERE`
  reveal vertically, then yield to three short edge-to-edge image bands with alternating `±10%`
  entrances, mask releases and staggered label/copy rises. `You choose where. We hold the rest.`
  becomes the settled heading above the bands. BEFORE and BETWEEN leave, while THERE lifts into a
  contained exit frame before normal scroll carries it away. Mobile Section 04 deliberately preserves the binding template's
  motion instead of becoming a plain carousel: a short pinned scene drives the same polar arc,
  holds the inherited THERE card alone for the first 22% of its range, introduces the remaining four cards, fades the copy
  before collision and expands only the fifth card. The phone arc uses fewer simultaneous cards
  and a shorter range than desktop.
- Reduced motion never builds any `matchMedia` branch, so no `ScrollTrigger` or pin is ever created;
  the existing reduced-motion block forces the same static, document-flow composition.
- Only tour copy anywhere in the code is the literal string `Tour content pending`; no tour name,
  location, duration or price exists.
- Label identity depends on one rule: `.gpt-band-text` is never transformed or faded, because it is
  the ancestor of the band label. The trailing entrance lives on `.gpt-band-copy` instead, so the
  measured `slot center - label home center` delta stays exact and the connected statement sits on
  the connector line with no compounding offset. Do not add a transform or an opacity change to
  `.gpt-band-text`; it would both displace the labels and hide the connected statement entirely.
- Paint order during the handoff is one flat stacking context: arc cards use a scripted
  `zIndex: count - index` so nearer cards cover further ones, `.gpt-there-frame` sits at `50` so the
  inherited leading card stays in front for any card count, and captions and the tours copy sit at
  `60`. None of `.gpt-acts`, `.gpt-tours`, `.gpt-acts-bands` or `.gpt-band` may take a z-index, and
  card zero must stay free of `transform` and `will-change`, or its caption gets trapped behind the
  photograph.
- Desktop states were verified during implementation. The mobile rebuild passes type and production
  build checks; browser automation became unavailable during its final viewport pass, so phone
  scroll-state QA remains the next required check before release.

## Section 06 build, "How Top Nomad Works"

- `components/gpt_HowTopNomadWorksSection.tsx` owns the cream editorial section, desktop left-field
  pin, font-aware masked intro rises, measured panel-center state model and one translated marker
  across three outlined rail stops. The rail shares `--gpt-editorial-rail-x` with Section 05's page
  gutter.
- `components/gpt_ProcessPanel.tsx` keeps the three steps in semantic ordered-list order, while
  `components/gpt_processStepsData.ts` holds all locked copy, alt text and replaceable asset paths.
- `components/gpt_ProcessImageReveal.tsx` adapts the assigned Venetian mechanic with 18 desktop
  strips and 9 mobile strips. Desktop reveal progress is scrubbed; mobile reveals once. Both settle
  to one semantic image and remove the decorative layer from rendering.
- Mobile is an unpinned single-column document flow using the dedicated 900 x 600 compositions.
  Reduced motion builds no section pin, text split or decorative strips and displays all semantic
  content immediately.
- Production images: `public/images/gpt_step_01_journey_desktop.webp`,
  `gpt_step_01_journey_mobile.webp`, `gpt_step_02_plan_desktop.webp`,
  `gpt_step_02_plan_mobile.webp`, `gpt_step_03_support_desktop.webp` and
  `gpt_step_03_support_mobile.webp`.

## Section 07 build, "The Campaign Passage"

20 November 2026. User-selected board:
`../gpt_final_design_references/gpt_campaign_passage_selected.png`.
This replaces the rejected China-only/three-placeholder prototype.

- Four named campaigns: Singapore & Thailand, China, Turkey, The Gambia.
- Contained image, local cream fade, lower threshold title, next-photo edge, name chooser and
  Previous/Pause/Next. No numeric pagination, decorative rules or homepage gallery preview.
- Curved SVG cover and travelling masked title replace generic crossfades; normal-flow entry/exit.
  Three-second autoplay pauses on interaction/offscreen/reduced motion. No long pin.
- Gallery has one unique image per campaign, 7px cumulative drag threshold, one bounded translated
  canvas, restrained release, measured source-tile expansion/reverse close, Escape and focus return.
- Vertical-block provider navigates only after full cover and waits for the destination before reveal.
  Home campaign, CTA viewport position and focus restore behind cover, without a later scroll trap.
- Singapore/China selected covers retained; Turkey/Gambia realistic generated covers authorized
  specifically on 20 November. Galleries disclose generated provenance. No new offer details invented.
- View trip is Singapore & Thailand only. A local copy of the Journey Deck sales implementation in
  `components/gpt_campaign_sales/` makes the public route work within this app. next.config.ts
  internally rewrites /campaigns/:slug to the existing campaign route with gpt_view=trip.
  The original topnomad-site application is unchanged.
- Obsolete Section 07/gallery/transition global CSS was removed; new styles are scoped in
  `components/gpt_CampaignExperience.module.css`.
- Build and typecheck passed; desktop visually verified, with responsive/fallback checks. See
  `../gpt_section07_verification/gpt_PASSAGE_VERIFICATION.md` for exact results and limitations.
- Desktop user acceptance and dedicated mobile review remain pending. Section 06 NOT DONE.
  Section 08/09 not started. No deployment.

## Section 08 build, 21 November 2026

The user authorized continuing from Section 07 and moved `The standard behind every journey.`
entirely into Section 08. This supersedes the prior Section 07 acceptance/status note.

- Selected source: `SectionsToImplement/gpt_08_Top-Nomad-Standard-Recognition/` corrected board.
- New `gpt_StandardRecognitionSection.tsx`, `gpt_StandardRecognition.module.css` and
  `gpt_standardMotion.ts` implement the asymmetric unboxed promises, one responsive welcome
  photograph and prominent full-width institutional names. No invented logos or endorsements.
- Exact desktop/mobile welcome assets copied to public/images. No new images generated.
- The incoming scroll boundary gently recedes Section 07's inner surface using the existing Terrene
  family, without touching its image-switch animation or Section 06. No added pin or scroll hold.
- Font-aware Terrene line masks precede one Venetian photograph reveal. Recognition then enters
  in sequence. Mobile's normal flow is heading, promises, recognition, photograph, `Where next?`.
- Reduced motion and no-JavaScript output remain complete. Completed reveals survive resize.
- Section 07's former bridge text, observer and CSS were removed; its inner wrapper now has
  data-portal-surface for the boundary. The heading occurs exactly once, in Section 08.
- Desktop implemented and visually verified in production; typecheck/build pass. See
  `../gpt_section08_verification/gpt_VERIFICATION.md` for current evidence/limits.
- User desktop acceptance and dedicated mobile review pending. Section 09 is not started.
  Section 06 remains NOT DONE. No deployment.

## Shared Trips and WhatsApp update, 23 November 2026

The user explicitly requested this update in both v1 and v2 after the v1 migration.
Catalogue cards now reveal once on viewport entry with a 380ms ease-out rise/fade,
45ms sibling stagger capped at 90ms, reduced-motion/static fallbacks, and immediate
keyboard/focus cancellation. Existing approved layouts and featured motion remain.
`Discuss the trip` opens the supplied WhatsApp line with booking intent, actual
package identity and month context. Destination-only selections explicitly name
the chosen place and request a separate quote, rather than the full package.
Both builds/typechecks and source/SSR regressions pass. No browser automation or
outgoing messages. See `../gpt_trip_updates/gpt_IMPLEMENTATION_NOTES.md` for files,
behaviour, verification and remaining visual-review limits.

## V2 campaign spacing and service diagram refinement, 7 December 2026

- User scope: v2 only, based on the supplied cramped homepage spotlight and apparent missing inclusion screenshots. V1 remains untouched.
- Used the requested `design-taste-frontend-v1` skill for controlled type scale, hierarchy and spacing within the existing brand and composition. No new assets, icon library, effect or dependency was introduced.
- The first spotlight now has two desktop title lines, `Thailand, Malaysia` / `& Singapore`, with a smaller bounded scale and 1.04 line height. Word wrappers preserve the existing character reveal while allowing natural word-boundary wrapping on mobile. The section heading is a distinct, medium-weight header with the chooser opposite it on desktop; mobile retains the stacked header.
- Increased title-to-copy and copy-to-action separation. Both existing CTAs remain. Desktop previous/pause/next controls align near the bottom action row rather than crowding the image/copy threshold. The narrow slanted next-image edge, local cream fade, photo overhang, viewport fitting and gallery separation are unchanged.
- Entry, active slide changes, exit and reduced-motion mechanics remain with the existing campaign passage implementation. No new pin or section transition was added; mobile controls remain in normal flow.
- There was no missing icon: current founder-confirmed packages have four inclusions, but the old diagram reserved five columns and drew five connectors. Its desktop grid now uses the actual service count and generates one connector per service. Current packages use a balanced two-by-two mobile tile arrangement with four corresponding curves. The historical five-service layout retains its three-plus-two mobile composition. Transfers were not reintroduced as a current-package inclusion. Icons remain monochrome and hover/reduced-motion behavior is preserved.
- Exact implementation files: `data/gpt_campaigns.ts`, `components/gpt_CampaignSpotlightsSection.tsx`, `components/gpt_CampaignExperience.module.css`, `components/gpt_campaign_sales/gpt_CampaignSalesPage.tsx`, `components/gpt_campaign_sales/gpt_CampaignSalesPage.module.css`. Regression coverage is in `components/gpt_trips/gpt_trips.test.mjs`.
- Typecheck and the production webpack build pass. Trips SSR/source regression: 17 passing tests; campaign request regression: 10; shared founder regression: 19. These checks are not browser visual approval.
- Desktop/mobile visual review remains pending: no browser automation was requested or approved for this refinement. No user browsers or existing servers were closed. Nothing was committed or pushed.

## Whole Journey photographic presence, 7 December 2026

- Scope: v2 Section 03 only, checked against `gpt_01_selected_three_acts_section.png` and `gpt_02_selected_exit_to_tours.png`. The user explicitly rejected an initial smaller-image treatment with too much cream. Final direction keeps the photograph full-width in every band; it must own the band rather than sit on a cream field.
- Existing desktop photographs now sit in complete 2:1 image planes, clipped by the existing band apertures. Full-size focal offsets are BEFORE 18%, BETWEEN 9%, THERE 12%. A narrower translucent copy veil replaces the opaque cream half-panel. No images were generated, replaced or edited.
- The existing THERE frame/counter-scale departure remains. Its photograph now reframes uniformly and recenters into the destination/card aperture using `gpt_journeyImageFit.ts`; the copy veil fades during that existing departure. Original entrance, reading beat, scroll range, frame shapes and tour arc are unchanged.
- Phone sources/layout are unchanged. Tall desktop windows use centered full-size crops. No-JavaScript/reduced-motion layouts remain static/readable; added transform/veil states clear on desktop teardown so they cannot leak into mobile.
- Exact files: `components/gpt_JourneyActsSection.tsx`, `components/gpt_JourneyToursExperience.tsx`, `components/gpt_journeyImageFit.ts`, `app/globals.css`; coverage in `../gpt_refinement_verification/gpt_verify_refinements.cjs`.
- Source/math checks are not visual approval. Desktop crop/continuity review and dedicated mobile review remain pending. No browser was launched, no v1 files changed, no commit or push.
- Validation: typecheck and final production webpack build pass; seven refinement/source/geometry tests, seventeen Trips SSR/source tests and ten campaign request tests pass (34 total). Two stale spotlight spacing assertions in the existing refinement suite were aligned with the preceding December 7 changes; no further spotlight styles were changed here.

## Campaign discovery and China detail refresh

- Homepage Spotlight now draws the three published departures from the same inventory as the catalogue. China and the Turkey and Gambia galleries follow them in the chooser and rotation.
- The featured selector keeps the two directional controls, removes the numeric index and gives the cover more space. The desktop catalogue puts three departures across, followed by a Special campaigns group with native lazy-loaded covers and fixed-size loading placeholders. On phones, the China services feature spans the row above the two gallery previews.
- China detail uses the existing campaign navigation, Raleway hierarchy, motion and photographic opening. Business, Leisure and Education use distinct surfaces from the trip deck vocabulary. The precise offers, NGN prices, expedited condition and visa wording are retained. Enquiries still carry the chosen service to Plan My Trip.
- Verification and captures are in `gpt_mobile_verification/gpt_campaign_refresh_report.md`.

## April 2027 single-destination trips

Zanzibar, Egypt and Morocco are regular priced campaigns with their own sales pages, galleries and prefilled enquiry routes. Each shows seven days in April 2027, ₦3,000,000 per person sharing, instalments, return flights, hotel accommodation, visa processing and a full itinerary, as supplied in the campaign flyers. Only the three earlier multi-destination packages continue to use their existing December payment deadline and visa-refusal terms.

The three April offers lead Featured Trips and the catalogue. Featured Trips runs on a three-second interval while in view, with pause and play, manual arrows, and safeguards for focus, hover, tab visibility and reduced motion. China retains its service page. The review evidence and image sources are in `gpt_mobile_verification/gpt_april_campaigns_report.md`.

## China catalogue feature

Turkey and The Gambia were retired from the campaign catalogue, homepage chooser and public campaign gallery routes. China now has an independent photo-led green feature below the six priced trips. The feature identifies the business, leisure and education service paths and links to the detailed services and separate gallery. The six priced trips keep their own gallery and enquiry routes. The former campaign entries do not affect country selection for custom travel.

The production build, 19 catalogue tests and eight HTTP regressions passed. Chromium emulation verified the feature, six trip cards, China services links and return focus at 360, 390, 430, 820 and 1440 px. Captures are `gpt_mobile_verification/gpt_china_feature_catalogue_390.png` and `gpt_mobile_verification/gpt_china_feature_catalogue_1440.png`.

## Campaign animation refinement

Featured Trips uses a 240 ms opacity transition for taps, clicks and autoplay. The previous photograph stays underneath the incoming photograph during the dissolve. Trip identity, price and actions update immediately. Keyboard actions and reduced motion use an instant swap. Visible autoplay remains at three seconds.

The China catalogue feature and its detail opening use a one-time 420 ms photo settle. The China headings and service actions stay readable throughout. Featured controls and catalogue CTAs use a short press scale when motion is allowed. No additional scrolling behavior or animation dependency was introduced.

The production build and campaign regressions passed. The isolated Chromium pass checked 360, 390, 430, 820 and 1440 px, including the timed autoplay and pause/resume, tap transition duration, instant keyboard swap, reduced-motion controls and the normal-motion China enquiry entry.

## Homepage loader on refresh

The homepage now starts its existing green loader and white-mark sequence before hydration. The responsive hero image loads in parallel. The conic wipe begins as soon as the short mark sequence and image permit, with a 1.2-second image wait limit. An independent fallback clears the opening cover if the app fails to hydrate. Top reload plays the introduction. Deep reload, route return, reduced motion and no JavaScript retain the readable hero or the restored position.

The production build, TypeScript checks and eight HTTP regressions passed. [Chromium verification and captures](gpt_mobile_verification/gpt_hero_loader_report.md) include first-paint checks with framework scripts withheld, slow and failed image requests, and missing hydration.

## Client corrections, 12 December 2026

Departure now uses the full country list in a native dropdown. Previously saved departure text remains selectable for draft compatibility. China service offers are explicitly visa-only and their enquiries enter the visa path. The section links full-concierge enquiries to Plan My Trip with China prefilled. The horizontal logo and wordmark now read Top Nomads, using an appended Montserrat Bold S while retaining the supplied artwork.

## .com service search expansion, 13 December 2026

The canonical origin is https://www.topnomads.com after the client corrected the domain and the live apex redirected to www. A /services hub and nine service pages expose approved service scope and quote requirements in server HTML, with unique metadata, breadcrumbs and Service schema. The existing Services navigation opens the hub. The Google favorites link opens the official user preference tool. Research and external release dependencies are documented in gpt_SEO_RESEARCH.md and gpt_SEO_RELEASE.md. The club repository was not edited.

## Mobile scroll stability, 14 December 2026

A reproducible height-only resize failure rebuilt the Journey while reading downstream sections. The isolated baseline measured 56 rebuild mutations per phone run and closing jumps of 587/488/235 px at widths 360/390/430. Repairs now ignore phone toolbar height changes, stabilize story eligibility and stage measurements, remove short phone chapter pins, and defer observer refreshes until scroll ends. The repaired 360/390/430/375/1440 px regressions had zero rebuilds and zero final displacement. See gpt_mobile_verification/gpt_SCROLL_REPAIR.md for evidence and physical-device limits.

## Mobile Process and Trust follow-up, 14 December 2026

Process and Trust now each occupy at least one stable mobile viewport and grow with their content. Process advances every 3.8 seconds while at least half visible, pauses when a user chooses a step, and offers Play/Pause. Hidden tabs, focus and reduced motion suspend autoplay. Trust's institution names are directly visible, replacing the mobile disclosure. Campaign Spotlights now uses a View all trips link to /campaigns.

The production build and 19 catalogue regressions passed. An isolated Chromium pass verified section heights, autoplay and manual pause, visible recognition, the Trips destination, and overflow at 360/390/430/1440 px. Captures are gpt_mobile_verification/gpt_process_viewport_390.png and gpt_mobile_verification/gpt_trust_viewport_390.png. Changes apply to topnomad_com.

## Forms and mobile process repair, 14 December 2026

Form audit and fixes are recorded in `gpt_FORM_AUDIT.md`: campaign country and scope
handoffs, retained edits, newsletter network recovery, truthful delivery status,
repeat-submit guards, date/contact/budget validation and undelivered-draft retry.
50 form regression groups pass, with nine HTTP groups and 22 browser campaign flows
verified in the preceding audit. No real enquiries or messages were sent.

The founder then requested removal of the mobile Process Pause/Play control, slightly
faster/fluid movement and repair of scrolling through Process and Standard. The repair
uses a 3.2-second autoplay cadence and 260ms interruptible card transitions. Keyboard
selection is immediate. The measured mobile viewport unit remains fixed during
height-only changes and refreshes on real width changes, eliminating a reproduced
824px cumulative section-position jump. Desktop/no-JS use the native svh fallback.
See `gpt_mobile_verification/gpt_PROCESS_MOBILE_REPAIR.md` for evidence and commands.
The user authorized pushing the form repairs together with this mobile follow-up.

## Package-value wording and mobile campaign swipes, 22 December 2026

The owner confirmed transfers are included and should be in the shared package
template. This supersedes earlier notes excluding transfers. All six current offers
now include that service, including their detail descriptions and automatic diagrams.
Catalogue and featured prices are introduced by “Flights, stays, tours & transfers”
and “All for”, with restrained emphasis and no bullet list. The only visible em dash
found in production copy was removed from the date-picker helper. See
`gpt_mobile_verification/gpt_PACKAGE_VALUE_NOTES.md` for checks and captures.

The preceding local swipe change extends mobile Campaign Spotlights gestures across
the card, removes the congested preview title, moves navigation below the card, and
preserves the curved reveal at a faster mobile time scale. See
`gpt_mobile_verification/gpt_CAMPAIGN_SWIPE_NOTES.md`. Both follow-ups remain local.

## Developer pack and landing film, 28 December 2026

Implemented all 13 unique flyer campaigns in the shared template, updating six existing entries and adding seven. Source-specific inclusions and NGN/USD prices supersede broad earlier package assumptions for new campaigns. Canton Fair is a separate visa campaign and is removed from recurring China offers together with its old NGN 520,000 price. Retreat terms absent from the flyers remain unconfirmed. Supplied landing video is compressed into responsive VP9 and H.264 versions. See `gpt_campaign_pack_2026/gpt_IMPLEMENTATION_NOTES.md` and the asset, QR, HTTP, browser and video reports for details.

## Mobile campaign imagery and frame links, 28 December 2026

Campaign Spotlights now links the complete photo and headline frame to its trip while preserving mobile swiping. Responsive mobile crops, small preview images and lighter flyer previews replace desktop assets on phones. The source images remain intact. The owner requested “per person” instead of “per person sharing” for live price labels and metadata. See the mobile follow-up in `gpt_campaign_pack_2026/gpt_IMPLEMENTATION_NOTES.md`.

The owner subsequently removed flyer sections from every campaign page. Valentine mobile motion now fits the deck to natural card content within the viewport; single-card journeys have a native scroll-driven entrance. Forward/reverse scrolling, content fit and reduced motion passed at three mobile widths. See `gpt_campaign_pack_2026/gpt_VALENTINE_MOTION_REPORT.json`.

## Gallery CTA removal, 28 December 2026

The owner postponed galleries. Removed Explore gallery links from landing spotlights, catalogue cards and featured offers, China services, and all campaign detail offers. Trip viewing, enquiries and the existing direct gallery routes remain available.
