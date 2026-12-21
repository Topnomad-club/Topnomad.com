# Homepage blog, section order and shared handoffs

Updated: 21 November 2026.
Status: implemented; typecheck, production build and source/production-HTML checks pass.
Desktop and mobile browser visual/interaction verification: PENDING, not approved.

## Subsequent console warning correction, 21 November

Subsequent user override: pause/play removed. Only Previous and Next remain, both retaining
autocomplete off and the deterministic disabled SSR snapshot. The previous second-button fill
rule was removed so Next does not inherit pause styling. Automatic rotation still pauses on
hover/focus/hidden/offscreen/reduced state; manual navigation or touch stops it for this mount.
The older three-control and until-Play descriptions below are historical and superseded.
Build/typecheck and the updated nine-check suite pass. No new browser approval.

The user supplied a Firefox hydration mismatch showing disabled Blog controls differing before
hydration. The current production HTML already had disabled attributes matching initial
`useState(false)`. Firefox's persisted dynamic button state is the likely cause, not a proven
React state race. All three buttons now use `autoComplete="off"` while preserving native disabled
semantics and the existing enhancement guard. No suppressHydrationWarning workaround was added.

The homepage loader mark separately declared approximate 44×46 dimensions for a real 512×529 PNG,
triggering Next Image's proportional-size check. `gpt_Hero.tsx` now declares the true intrinsic
dimensions, sizes="44px" and allowed quality 78, retaining existing width/auto-height CSS and all
loader/reveal timelines. MetaMask orphaned-stream logs originate in moz-extension scripts.

Production build/typecheck pass. The source/production suite now has nine passing checks,
including all three autocomplete/disabled SSR snapshots and the loader's PNG dimensions.
Firefox reproduction remains pending. This narrow fix does not claim new visual approval for
the complete blog or homepage, and does not alter its rotation or motion.

## Source and composition

Selected blog reference: `../../gpt_final_design_references/gpt_blog_editorial_reference.png`.
Source entries: `../../topnomad-site/lib/content.ts`, JOURNAL-01 through JOURNAL-03.
Copy, categories, kinds and alt text are unchanged. Existing source PNGs are copied byte-for-byte.
No generation, raster editing, invented dates, full articles or fake Read more/archive destinations.
Next Image serves responsive optimized derivatives of the existing photographs.

Pale Savanna/cream surface, mixed serif/sans heading, large image plus adjacent excerpt and a
next-photo peek. No floating card shells, ornamental rules or numeric pagination. The heading
retains the original site's What we’re learning on the ground. Next preview is discovery, not a link.

## Behavior

- Entry: existing Terrene-derived masked heading rise, no invented canonical text variant B.
- Active: one translated track, 3800ms cadence, 640ms move, established in-out curve. This follows
  Emil's named guidance on spatial continuity, restrained timing and deliberate interruption.
- Previous/Pause/Next have 46px targets, visible focus and brief press feedback. Manual navigation
  pauses until Play; focused controls still suspend autoplay until focus leaves the section.
- Fine-pointer hover, keyboard focus, touch, offscreen state and hidden tabs suspend autoplay.
- Backward and forward wrap each move only one preview; two decorative trailing clones are
  aria-hidden and inert, never additional posts. Automatic changes are not live-announced.
- Mobile: image, title, excerpt and category in each slide, next-image peek, controls and deliberate
  horizontal swipe. Native vertical scrolling is not intercepted. No pin or inertia.
- Reduced motion: all three real entries in a static finite list, no autoplay or moving controls.
- No JavaScript: native horizontal overflow and scroll snap, all three real entries readable.
- Resize: cancel the active move and settle on the selected real preview; observers/timers/listeners
  and animations are scoped and cleaned up. Exit: normal flow into the existing closing entry.

## Homepage order and handoffs

Hero/Africa → Campaigns → Whole Journey/Tours → People → Process → Standard → FAQ → Blog → Closing.
Historical section numbers remain unchanged. No internal Section 06 repair; it is still NOT DONE.

People → Process and Standard → FAQ reuse `gpt_heroDestructionWebGL.ts`, the actual hero FBM
consumption shader, not a newly labeled fade. Each boundary takes one viewport of native scroll:
grow cover, fade outgoing only while completely covered, release. No new pin or wheel/touch lock.
The hero's default renderer loop is unchanged; new instances render on progress/resize only with
a 1.25 DPR cap. A CSS cream wipe handles unavailable/lost WebGL. Reduced motion creates neither
handoff. Portal canvases cannot be clipped by section/pin ancestors and never catch input.

FAQ's existing reveals now start in the shared cover's release window. Existing finite chapter holds
remain owned by ChapterPauses. Stale Process → Campaign and Campaign → Standard tweens are removed
because those sections are no longer adjacent. The service promise uses ink on cream, without shadow.

## Files

New implementation:
- `components/gpt_BlogSection.tsx`, `components/gpt_BlogSection.module.css`
- `components/gpt_blogInteraction.ts`, `data/gpt_blogPosts.ts`
- `components/gpt_SectionHandoffs.tsx`, `components/gpt_SectionHandoffs.module.css`
- `components/gpt_sectionHandoffState.ts`
- `public/images/gpt_blog_lagos.png`, `gpt_blog_homecoming.png`, `gpt_blog_delegate_day.png`
- `gpt_blog_verification/gpt_verify_blog_and_handoffs.cjs`, this record
- `../../gpt_final_design_references/gpt_blog_editorial_reference.png`

Updated implementation: `app/page.tsx`, `app/globals.css`, `components/gpt_heroDestructionWebGL.ts`,
`components/gpt_campaignPortalMotion.ts`, `components/gpt_standardMotion.ts`, `components/gpt_FAQSection.tsx`.
Structure, motion system, project notes, READ_FIRST, NEXT_AGENT_HANDOFF and 07/08 briefs updated.
Old site and website_advance remain untouched.

## Verification and remaining limitations

- `npm run typecheck`: pass.
- `npm run build`: pass.
- `node gpt_blog_verification/gpt_verify_blog_and_handoffs.cjs`: seven checks, pass. Tests exact
  source copy/assets, production order, no dead links, 3800ms cadence, wrap arithmetic, pause
  conditions, static/mobile contracts, full-cover sequencing and the ink promise correction.
- Existing four FAQ and four Dossier checks: pass.
- Production preview is available at http://localhost:3128. Only the owned preview was restarted.
- HTTP checks returned 200 for the homepage and the 640px blog image derivative. An initial image
  request exposed that default quality 75 is excluded by this project's allowlist; the component
  now explicitly uses allowed quality 78, covered by the regression check.
- No browser was started or attached: current AGENTS requires explicit user approval for this
  request. Source checks do not establish visual fidelity, actual autoplay cadence, WebGL timing,
  touch behavior or breakpoint quality. These await an isolated browser review when authorized.
- Relocated campaign gallery-return scroll geometry and the earlier Section 09 resize regression
  remain pending; previous screenshots do not verify this changed homepage order.
- No published article/archive routes exist. This is intentionally a preview section until real
  article destinations/content are supplied, not a fabricated publishing system.
