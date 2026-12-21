# Top Nomads v2 mobile implementation and verification

## Mobile boundaries, Plan navigation and China campaign

Process and Trust each occupy at least one mobile viewport and can grow with their content.
Phone chapter boundaries use normal vertical scroll so a previous chapter's wipe cannot cover
the active Process panel. The home page still clips horizontal overflow.

Plan uses a native country dropdown with all remaining countries available on phones and desktop.
Selections are individually removable and no longer capped at three. The labelled exit goes home
or to the originating page. In-form Previous buttons name their destination and keep answers.
Phone progress shows and fills one segment for each reached stage.

China is a separate service catalogue linked from its Campaign Spotlight. The five NGN amounts
and the conditional expedited surcharge come from the founder's supplied flyer. The generated
photograph is separate from all service copy. Package enquiries enter the existing qualification
form with China and the selected service prefilled. The Great Wall gallery image remains available.

## Photo-led phone compositions

The founder's comparison showed the compact controls still looked like another stacked layout.
The latest phone direction groups the active Process photograph and caption in one panel, with
the numbered selector below it. Trust uses an edge-to-edge welcome photograph as the heading's
backdrop, followed directly by the green promise selector and partner disclosure. At 372×662 both
sections still fit in their default states. See the current captures for
[Process](gpt_composition_372_process.png) and [Trust](gpt_composition_372_trust.png).

### Visibility and horizontal scroll follow-up

On phones the Trust chapter now scrolls directly into FAQ. The former viewport-wide wipe could
begin while Trust was still visible, obscuring its lower content. The short Trust pin is also
disabled on phones so opening the partner disclosure leaves all names reachable in document flow.
FAQ enters as it reaches the viewport. The welcome photo uses its native 4:3 ratio, and the home
page clips horizontal overflow without adding a scroll container. Phone horizontal overscroll is
suppressed. The matching boundary capture is [Trust into FAQ](gpt_composition_372_trust_faq_boundary.png).

## Compact Process and Trust compositions

The founder rejected the remaining long vertical phone stacks. The selected Process storyboard
uses a numbered rail and one active panel on desktop, with a linear stack in its phone inset.
The selected Trust Dossier uses a continuous green field, one welcome photograph, three short
promises and named institutional recognition. Both original sheets are still useful authorities
for hierarchy. Their linear phone insets do not solve the newly reported scroll problem.

Compared three structures using the project's design process. A shorter linear stack leaves the
same repeated scroll. A swipe-first row conceals other steps until a gesture is discovered. A
visible three-choice rail beside one interchangeable panel makes every step discoverable and keeps
the section height stable. For Trust the same compact selection pattern exposes all three promise
titles, with one readable paragraph and a separate native disclosure for the partner names. The
phone controls are optional enhancements. The full content is available in the fallback layout.

On production Chromium, all Process and Trust choices were exercised along with opening and closing
the partner disclosure. At 372×662, Process measures 639px and Trust's closed content area measures
503px before section padding. The tests also covered 360×640, 390×844, 430×932 and 1440×900.
See [Process](gpt_compact_372_process.png) and [Trust](gpt_compact_372_trust.png).

## Tours, Process and Trust follow-up

- Tours measures the first card against the copy on phones. The gap is 24px, with the entire card
  in view at the checked sizes. Cards travel farther apart on the arc and reduce in scale as they
  move off center. The final photograph fades fully to the site's ink color before People enters,
  and the fade reverses on upward scroll.
- Process uses three numbered steps in normal phone scroll. The heading, first step and photo fit
  together in the opening viewport. The actual photographs remain visible under their animated strips.
- Trust uses a naturally wrapped, left-aligned title followed by the existing welcome photo, compact
  promise rows, and a separate recognition block. Phone copy uses normal wrapping without line masks.
  Desktop retains its three-column arrangement and the existing transition into FAQ.

The production build and the focused Chromium checks passed at 372×662, 390×844, 430×932 and
1440×900 with no page errors or horizontal overflow in the captured states. Captures at 372×662:
[Tours](gpt_final_sections_372_tours.png), [arc](gpt_final_sections_372_arc.png),
[blackout](gpt_final_sections_372_blackout.png), [Process](gpt_final_sections_372_process.png),
and [Trust](gpt_final_sections_372_standard.png).

## Follow-up after founder review

The founder's seven phone captures reopened the mobile composition review. The earlier matrix below
records the first pass and does not establish acceptance of the revised scroll choreography.

- Whole Journey starts on cream with display-size BEFORE, BETWEEN and THERE. The existing labels
  move from the vertical connector into the alternating bands. There is one sticky stage through
  Tours. The THERE photo opens into a larger frame, aligns with the first card and hands off to
  the existing polar arc. The mobile photo plane compensates for the frame's live scale.
- People uses one phone-height changing composition, with six scroll-driven reasons and a directly
  selectable rail. The photographs retain the Venetian reveal. Short and reduced-motion layouts
  retain the readable sequence in document flow. Process uses overlapping sticky panels and keeps
  its existing photograph and text reveals. The existing Trust, FAQ, Blog and Closing mechanics
  remain distinct, including the assigned boundary burns.
- Campaign arrows and playback move beside Browse campaigns. Trips restores its title, subtitle
  and concierge introduction above the featured image. Plan keeps a visible header, 16px supporting
  copy and a full-width Continue action after the choices. All options remain in the same list.
- The focused review script samples the Journey at multiple positions in both directions, checks
  the visible photographs, exercises a People rail item, checks campaign control placement and
  activation, and checks Trips and Plan. Frame ordering is recorded in `gpt_story_review_report.json`.

Review sheets: [372×662](gpt_story_review_372.png), [390×844](gpt_story_review_390.png),
[430×932](gpt_story_review_430.png) and [1440×900](gpt_story_review_1440.png).

The final production review recorded 64 frames across the four sizes with zero uncaught page
errors. It verified the expanding photo covered its aperture, the campaign arrow received a real
click, and Continue advanced Plan. The build, typecheck, 27 in-app Trips and campaign request
checks, and six no-JavaScript and reduced-motion checks passed within the follow-up scope.

The historical shared refinement suite still has a source assertion for the former below-slide
mobile controls. The in-app Trips regression and focused browser review cover the new placement.
Founder approval remains open.

Date: 8 December 2026.

Status: responsive repairs implemented and verified in isolated Chromium viewport emulation.
Ready for the founder's final visual review before any push. This is not deployment approval or
physical-device, Safari, Firefox, live inbox or production geolocation verification.

## Scope and repository boundaries

Application changes are confined to `site_v2`. The separately requested shared handoff is updated
at `../../gpt_NEXT_AGENT_HANDOFF.md`. No v1 source, reference-library files or production image assets
were changed. No image/video generation, commit, push or deployment was performed.

The workspace has an unusable/empty root `.git` directory, `site_v2` has no separate `.git`, and
`topnomad-site` has its own repository. Root repository discovery failed. No Git mutation was attempted.
Existing files were changed with targeted patches; unrelated work was preserved.

Read the December founder corrections and December 7 panorama record ahead of historical decisions.
The homepage order remains Hero/Africa, Campaigns, Journey/Tours, People, Process, Trust, FAQ, Blog,
Closing, Footer. Galleries and the existing four-stage Journey Ribbon are retained.

## Actual repairs

| Before | After | Why |
| --- | --- | --- |
| The phone menu removed its toggle from Tab order and could pass focus through the hero CTA | Shared navigation focus ownership, every-Tab cycling, Escape return, outside dismissal, closed-menu inert state and breakpoint closure | Keep all navigation usable without focusing content behind the menu |
| Services, About and How it works targeted missing IDs | Real section anchors resolve those destinations | Make existing navigation actions work |
| Whole Journey lost its heading during the reading beat; a late visibility set could keep the promise hidden | Coordinated heading/promise timing and explicit reversible `autoAlpha` states | Preserve the story and a readable settled composition |
| Phone bands used roughly 13px service copy | 16px copy with local directional contrast veils | Readable service information without replacing the photographs |
| Mobile Journey/Tours consumed 4.2 plus 5.8 viewports of pin travel | 3 plus 3.8 viewports, retaining connector, alternating bands, departure, polar arc and final-card expansion | Shorten the phone sequence without discarding its assigned mechanics |
| Async Journey builds and teardown could leave stale state across resize | Generation guards, phone resize rebuilds, scoped cleanup of transforms, opacity, media and blackout properties | Prevent competing builds and mobile/desktop transform leakage |
| Desktop-style absolute phone geometry could survive without animation setup | Explicit static phone Journey/Tours layout and readable Hero/Africa fallback; no permanent no-JavaScript loader | Keep complete content when JavaScript is absent or enhancement is unavailable |
| Trips counted header space twice, left a cream gap and pushed its actions down | 96px header allowance counted once, viewport opening and correctly placed photographic field | Fit both featured-trip actions at 360, 390 and 430px while retaining two-column results |
| People rail labels were small and faint, with an oversized mobile closing bridge | Larger, higher-contrast rail labels, 16px reason copy and a shorter content-based bridge | Improve orientation and the handoff into Process |
| Later FAQ rows stayed transparent until reaching the top third of the screen | Later rows reveal at 88%; the first row and introduction keep their boundary-aware entry | Avoid a false empty lower viewport while retaining the burn handoff |
| Country arrays disappeared from Plan's live summary | Selected countries are joined into the existing summary | Keep selection, review and summary consistent |
| Ordinary sales links and destination GET forms bypassed the route cover | Hydrated eligible internal links and campaign GET forms use the existing covered route commit; native fallbacks remain | Preserve full/single-destination qualification context and transition timing |
| Plan's Back control always led home | Origin snapshots restore the actual entry page, query, scroll and source control; closed menu sources return focus to their toggle | Preserve the visitor's place through planning and gallery journeys |
| Portrait cover images requested only their narrow CSS width | Cover-by-height image hints, observed as 560px for the phone hero and 1024px for People at 390×844 | Deliver sharp existing photography without generating or replacing assets |
| The Journey introduction video could continue behind settled bands | Playback is limited to its visible intro, with offscreen/hidden-tab pause and cleanup | Avoid unnecessary phone video decoding |
| Africa's video source did not explicitly reload across its responsive breakpoint | The existing phone/desktop film and poster switch when crossing 780px | Keep orientation and breakpoint changes coherent |

The design-taste skill informed hierarchy and spacing restraint; Emil's guidance informed motion,
focus and transform lifecycle; Impeccable informed responsive, contrast and fallback repairs.
The existing identity, photographs, logos and section mechanisms remain the visual authority.

## Routes and viewport matrix

The matrix contains 206 recorded viewport captures, with no recorded horizontal document overflow,
broken visible images, uncaught page errors or failed requests in its completed cases.

| Viewport | Recorded captures | Report |
| --- | ---: | --- |
| 360×800 | 29 | `gpt_matrix_360_report.json` |
| 390×844 | 32 | `gpt_matrix_390_report.json` |
| 430×932 | 29 | `gpt_matrix_430_report.json` |
| 820×1180 | 29 | `gpt_matrix_820_report.json` |
| 1366×768 | 29 | `gpt_matrix_1366_report.json` |
| 1440×900 | 29 | `gpt_matrix_1440_report.json` |
| 844×390 landscape | 29 | `gpt_matrix_844_report.json` |

Every matrix size covers homepage chapters and footer, `/campaigns`, `/plan`, and these three
sales routes with their separate gallery routes:

- `/campaigns/thailand-malaysia-singapore`
- `/campaigns/thailand-cambodia-vietnam`
- `/campaigns/cancun-cabo-san-lucas`

The 390px matrix additionally covers `/campaigns/china/gallery`, `/campaigns/turkey/gallery` and
`/campaigns/gambia/gallery`. All six gallery routes also received expanded-viewer interaction checks.

The matrix was captured during the repair pass. Later focused `gpt_media_*`, `gpt_motion_*`,
`gpt_flow_*` and interaction reports confirm the resulting changes; final media captures supersede
earlier matrix/contact-sheet views of Hero, People, Journey and FAQ. Desktop composition captures
remain applicable because later image-size/contrast changes are phone-specific and later focus
changes do not alter desktop layout.

## Interaction, motion and fallback evidence

The focused reports contain 81 passing scenarios with zero recorded failures or uncaught page errors:

| Report | Passing scenarios | Coverage |
| --- | ---: | --- |
| `gpt_interaction_360_report.json` | 11 | Menu, campaigns, FAQ, blog, catalogue, recovery, filters, budget, route return, gallery drag and complete trip form |
| `gpt_interaction_390_report.json` | 17 | The same interactions plus all seven planning branches; strict Tab cycling, first-invalid focus, Review/Edit and blocked-network retry state |
| `gpt_interaction_430_report.json` | 11 | Menu, campaigns, FAQ, blog, catalogue, recovery, filters, budget, route return, gallery and complete trip form |
| `gpt_fallback_report.json` | 6 | No-JavaScript and reduced-motion homepage, native FAQ, complete blog and sequential sales deck |
| `gpt_motion_report.json` | 7 | Forward/reverse Journey, 390→820→1440→844→390 resize and deep reload in Journey, Tours, Process, Trust and Closing |
| `gpt_routes_report.json` | 4 | Full-trip CTA, destination-only GET form, source return, covered commits and cross-page About anchor |
| `gpt_galleries_report.json` | 6 | Every gallery: pointer open, Close, keyboard open, Escape, resize and source focus |
| `gpt_sales_report.json` | 14 | Every settled Journey Deck card at 360px, reversal and mid-deck refresh on all three offers |
| `gpt_media_report.json` | 5 | Correct image resource sizes, visible-intro playback, offscreen pause, FAQ visibility and live video-source switching |

Route observation recorded four sales/Plan pathname changes with all cover blocks fully scaled and
the overlay in `covered` phase. Catalogue → sales → gallery → sales → catalogue returns preserve
sorting, reading position and source focus. Country search recovery carries Algeria into Plan and
returns to its preserved search. Country chips, budget error recovery, range keyboard control and
sorting were exercised. Campaigns retain their 2-second cadence and explicit Play safeguard; the
blog retains 3.8-second autoplay with only previous/next controls.

All four Plan stages were exercised for trip, visa, campaign, tour, service, group and unsure at
390px. Trip also ran at 360 and 430px. A 390×480 viewport-height check confirms that contact actions
remain scroll-reachable; this emulates reduced available height, not a physical software keyboard.

Browser tests block every enquiry POST. Network-failure tests keep answers and display an error.
Successful delivery, qualification receipts and WhatsApp payload rules are covered by existing
mocked server regressions, not real email or WhatsApp sends.

## Screenshots for founder review

Start with these individual captures of the repaired states:

- [Final phone hero](gpt_media_hero.png)
- [Final settled Journey bands](gpt_media_acts.png)
- [Sharper People photograph and readable rail](gpt_media_people.png)
- [FAQ with visible following questions](gpt_media_faq.png)
- [Trips opening and two-column catalogue overview](gpt_routes_390.png)
- [Sales template overview](gpt_sales_390.png)
- [Tablet Trust photograph and reading surface](gpt_matrix_820_1180_trust_photo.png)
- [Phone form with reduced available height](gpt_keyboard_height_contact_390.png)
- [Complete trip Review](gpt_flow_390_trip_review.png)
- [Destination-only qualification arrival](gpt_routes_single_destination_arrival.png)

Full-size files follow `gpt_matrix_WIDTH_HEIGHT_STATE.png`. Settled sales cards follow
`gpt_sales_SLUG_card_INDEX.png`; expanded viewers follow `gpt_galleries_SLUG_viewer.png`.
Baseline and `gpt_superseded_*` artifacts are historical diagnostics, not outstanding release failures.

## Build and regression checks

Production webpack build and TypeScript pass. The existing regression checks passed:

- Trips: 17.
- Campaign requests: 10.
- Journey image fitting, reciprocal scaling, connectors and campaign interaction: 10.
- Founder data, qualification and mocked delivery: 19.
- Blog and section handoffs: 9.
- FAQ: 4.
- Page-transition return helpers: 8.
- Actual-provider readiness scheduler: 8.

Total: 85 regression checks. The manual design detector returned no deterministic findings.
The founder suite includes read-only assertions and mocked module tests against v1; no v1 server
was started and no v1 file, commit or deployment was changed. No commercial, currency,
qualification or legal terms were rewritten.

## Verification limits and release gates

- Chromium phone viewport/touch emulation was used, not a physical iPhone or Android phone.
- Safari, Firefox, actual browser chrome/notches and physical keyboard behavior remain unverified.
- No live email delivery, WhatsApp message, subscription, production geolocation, GA4 DebugView,
  Vercel preview or deployment verification was performed.
- Existing provisional People imagery and the unfinished African-tour inventory/content remain
  content signoff items. Existing photographs were reused, not certified as final licensed assets.
- Headless browser runs were split after interrupted long runs. A first diagnostic driver also had
  incorrect selectors and an unfinished smooth-scroll measurement. Corrected reports above passed;
  superseded artifacts are clearly named. No physical-device frame-rate claim is made.
- Founder visual acceptance, including the historically unapproved desktop Process section,
  remains the founder's decision. This pass does not silently grant that approval.

No known mobile implementation failure remains in the completed Chromium checks. V2 is ready for
the founder's final review before pushing, with the external/content signoffs above still open.
The temporary preview on port 3178 is no longer listening. Owned browser runs close their own
instances; no user browser was attached to, reset or shut down.

## Reproducing the checks

From `site_v2`, run `npm run build -- --webpack`, then start a local production preview on port 3178.
The scripts in this directory launch isolated system Chromium and block enquiry POSTs:

```sh
node gpt_mobile_verification/gpt_probe.cjs --matrix --width=390
node gpt_mobile_verification/gpt_interactions.cjs --width=390
node gpt_mobile_verification/gpt_resilience.cjs routes
node gpt_mobile_verification/gpt_resilience.cjs fallback
node gpt_mobile_verification/gpt_resilience.cjs motion
node gpt_mobile_verification/gpt_resilience.cjs galleries
node gpt_mobile_verification/gpt_resilience.cjs sales
node gpt_mobile_verification/gpt_resilience.cjs media
```

Do not substitute an existing CDP/user browser or run real delivery without separate approval.
