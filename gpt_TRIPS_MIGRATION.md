# V1 Trips and campaign migration

Date: 23 November 2026.
Status: implemented in v1; typecheck, production build, source/SSR tests and production
HTTP checks pass. Browser visual and interaction review is pending explicit permission.

## Scope and authority

The user-approved `site_v2` Trips collection and campaign sales templates are the source,
including the final headline spacing and discreet contextual Back control. Copy, do not move.
Do not modify or remove v2 files. V1 must have no image-inspection routes or actions.
Keep the existing v1 footer and existing enquiry/application flows.

V1 homepage retains everything through `We started by solving this for our own circle.`,
then only `Tell us what you’re planning.` and the footer. Unmounted section source stays available.
Update navigation to avoid links to removed homepage sections.

## Direction contract

THESIS: transplant the accepted editorial Trips collection and cinematic Journey Deck, not a redesign.
OWN-WORLD: cream, ink, Georgia editorial display, Raleway interface, existing brand photography and monochrome icons.
STORY: browse three real packages, filter, inspect the sales itinerary, request the full journey or one destination on WhatsApp.
FIRST VIEWPORT: retain approved photo/copy proportions, real horizontal logo, minimal Back, wallet offer and separated title rhythm.
FORM: user-pinned existing implementation; no seeding or new concept round. Native mobile catalogue is two columns; mobile deck retains its approved stacking. Reduced motion is static readable flow; route changes happen under cover.
FINISH: preserve the approved design, document asset provenance here, and close the
source-review findings. Do not substitute source checks for visual approval.

## Constraints

Three full packages cost NGN 6,500,000 per person. No inferred year, exact departures, deposit,
availability or inclusions. Destination-only requests require separate quotes. Existing assets
are copied without generation. Browser visual review requires new explicit user permission.
The 21st CLI is unavailable; reuse the approved local components, not external replacements.

## Repository baseline

`git pull --ff-only`: already up to date at `239e50b`.
Existing local edits to layout, config and package scripts and an unfinished older campaign port
were present before migration. Retain local-font setup and scripts; update overlapping campaign
implementation to the explicitly requested approved version. No commit or push requested.

## Implemented routes and behaviour

- `/campaigns`: featured opening, searchable/filterable/sortable Trips catalogue, three
  real packages, two-column mobile catalogue and the existing v1 footer.
- `/trips`: permanent redirect to `/campaigns`.
- `/campaigns/thailand-malaysia-singapore`: Thailand 5 days, Malaysia 1 day,
  Singapore 5 days; February; 11 days total.
- `/campaigns/thailand-cambodia-vietnam`: Thailand 4 days, Cambodia 3 days,
  Vietnam 4 days; February/March; 11 days total.
- `/campaigns/cancun-cabo-san-lucas`: Cancún 5 days, Cabo San Lucas 5 days;
  April; 10 days total.
- Each current package is NGN 6,500,000 per person. No old deposit or balance
  terms are attached to these packages. Requests for only one destination explicitly
  require a separate quote and open WhatsApp with the correct package context.
- The old December 2026 sales URL redirects to the first current package instead of
  advertising old terms. Unknown package URLs return 404.
- No gallery buttons, links, components or routes were added to v1. Requests to those
  absent nested routes return 404.

The accepted sales hero, separated headline rhythm, wallet offer, monochrome handled
diagram, finite scroll-driven Journey Deck and mobile deal mechanics are copied from
v2. Static CSS and reduced-motion fallbacks remain readable. The catalogue keeps only
the sales-page action per trip. Actual horizontal brand artwork replaces text stand-ins.
The logo links home; discreet Back uses the stored entry URL, filters, scroll and focus,
with the catalogue as its direct-entry fallback.

V1 keeps its existing three-sheet route-transition design. Commit happens under the
completed cover, followed by finite destination-readiness and return-state restoration.
Repeated activation is locked. Query-only updates and same-page anchors do not create
route covers. Explicit anchors take precedence over unrelated saved scroll positions.
Existing enquiry/application forms were not edited or submitted.

## Homepage and navigation

`app/page.tsx` now mounts Nav, HeroTakeover/Hero, Offer, Benefits, Partners,
EditorialStatement and Story, followed directly by Closing and Footer.
Nothing else renders after `We started by solving this for our own circle.`.
Unmounted section components and their content were not deleted.

The menu and footer expose Trips, About us and Contact without dangling links to
removed homepage sections. The existing footer appearance, social links, newsletter
and enquiry entry points remain intact.

## Exact implementation files

New or updated migration files:

- `app/gpt_campaigns/[gpt_slug]/page.tsx`
- `lib/gpt_campaigns.ts`
- `components/gpt_campaign/gpt_CampaignSalesPage.tsx`
- `components/gpt_campaign/gpt_CampaignSalesPage.module.css`
- `components/gpt_campaign/gpt_CampaignBackLink.tsx`
- `components/gpt_campaign/gpt_CampaignMotion.tsx`
- `components/gpt_campaign/gpt_deckMotion.ts`
- `components/gpt_campaign/gpt_CampaignIcons.tsx`
- `components/gpt_campaign/gpt_CampaignRequest.tsx`
- `components/gpt_campaign/gpt_CampaignRequest.module.css`
- `components/gpt_campaign/gpt_campaignRequests.ts`
- `components/gpt_campaign/gpt_campaign.test.mjs`
- `components/gpt_trips/gpt_TripsIndex.tsx`
- `components/gpt_trips/gpt_TripsIndex.module.css`
- `components/gpt_trips/gpt_tripCatalogue.ts`
- `components/gpt_trips/gpt_navigationReturn.ts`
- `components/gpt_trips/gpt_migration.test.mjs`
- `components/gpt_trips/gpt_migration_http.test.mjs`
- `gpt_TRIPS_MIGRATION.md`

Existing v1 integration files modified:

- `app/page.tsx`
- `components/navigation/Nav.tsx`
- `components/footer/Footer.tsx`
- `components/page-transition/PageTransition.tsx`
- `components/page-transition/TransitionLink.tsx`
- `lib/content.ts` (navigation entries only)
- `next.config.ts` (collection/detail rewrites and Trips alias)

Pre-existing local changes to `app/layout.tsx` and `package.json`, local Raleway font
and icon licence documentation were preserved. No v2 documentation was updated.

## Asset provenance

No images were generated, edited or re-encoded for this migration. These approved
local destination images were copied byte-for-byte from
`site_v2/public/images/` to `topnomad-site/public/assets/`:

| Filename | Migration status |
| --- | --- |
| `gpt_campaign_singapore_hero.webp` | Already in the unfinished v1 port; retained |
| `gpt_campaign_singapore_journey.jpg` | Already in the unfinished v1 port; retained |
| `gpt_campaign_thailand_journey.jpg` | Already in the unfinished v1 port; retained |
| `gpt_package_01_malaysia_support.webp` | Newly copied |
| `gpt_package_02_cambodia_support.webp` | Newly copied |
| `gpt_package_02_vietnam_cover.webp` | Newly copied |
| `gpt_package_03_cabo_cover.webp` | Newly copied |
| `gpt_package_03_cancun_support.webp` | Newly copied |

The Singapore hero is the existing user-selected Marina Bay image. Preserve the
source data's illustrative/generated-image labels on the newer destination media;
these are not proof of a particular hotel, route or guaranteed included experience.
No additional stock-licensing claims are made here. Existing v1 `/brand/logo-h-color.png`
is byte-identical to the approved v2 horizontal brand artwork. Next Image responsive
optimization remains enabled; an optimized 640px production response was checked.

## Verification and source review

- `npm run typecheck`: pass.
- `npm run build`: pass. The collection/detail adapter is dynamic because the index
  consumes query parameters. A production-only index 500 caused by static fallback
  generation was found during HTTP checks and fixed before the final passing run.
- `node components/gpt_campaign/gpt_campaign.test.mjs`: 16 tests pass.
- `node components/gpt_trips/gpt_migration.test.mjs`: 12 tests pass.
- `node components/gpt_trips/gpt_migration_http.test.mjs`: 7 production HTTP groups pass,
  covering inventory, filters, budget validation, actual sales HTML, homepage order,
  redirects, absent inspection routes, existing page responses and image delivery.
- `git diff --check`: pass.
- Read-only source finish review: four material findings resolved (same-path query
  cover lock, explicit-anchor precedence, non-home logo fallback, and v1 CSS resets
  affecting chapter font weight and filter-dialog centring).
- SHA-256 comparison of all 175 protected v2 files: no changes, additions or removals.

Impeccable and UI-build guidance were used to preserve the approved design and check
the v1 integration, not to invent a new aesthetic. Local CSS explicitly preserves the
v2 heading weight and native dialog centring against v1's Tailwind/global resets.

## Remaining limitations / handoff

- Browser review was not run: current project rules require fresh explicit permission.
  Source, SSR and HTTP checks are not visual approval of desktop, mobile, scroll,
  focus, hydration or transition feel.
- `/enquire` retains its existing client-rendered form inside a null Suspense boundary.
  HTTP verification confirms its response and metadata, not its mounted controls.
- Exact departure year/dates, availability, payment schedule and confirmed inclusions
  still require founder data. The original empty-results special-trip CTA remains
  disconnected, matching the approved collection specification; WhatsApp remains
  the working request channel elsewhere.
- No form, message, purchase or external submission was sent by verification.
- Changes remain local and uncommitted. Nothing was pushed or deployed.
- The temporary production verification server on port 3157 was stopped.
  No existing user server or browser was closed.

## Subsequent authorized update

The user's next request explicitly applies to both versions: catalogue cards reveal
on first viewport entry, and `Discuss the trip` opens the supplied WhatsApp line with
full-package or selected-destination booking intent. Implementation and verification
details are recorded in `../gpt_trip_updates/gpt_IMPLEMENTATION_NOTES.md`. The migration
freeze on v2 above describes that migration, not this newer shared update.
