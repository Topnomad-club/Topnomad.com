# FAQ addition: implementation and verification

Date: 21 November 2026
Status: implemented; source and production markup verified. Browser visual/interaction review pending.

## Reference lock

The user's FAQ screenshot controls the composition: bold sans heading on the left, introductory
copy below, stacked rounded disclosures on the right, plus/minus controls, softly filled expanded
state, thin outlines on closed states. No photography, brand-colour cards or extra decorative rules.
The attached source is preserved as `gpt_faq_layout_reference.png` beside this file.

The existing application supplies cream/ink tokens and Raleway typography. The original site's
`components/faq/Faq.tsx` supplies native disclosure mechanics, not its centered/rule-heavy layout.
This direct reference lock uses the UI-build and Refero workflows; the 21st CLI and live Refero
research tools were unavailable. No dependencies were installed and no images generated.

## Source and copy

Six questions and answers copied from `topnomad-site/lib/content.ts`, `FAQ` export, into
`site_v2/data/gpt_faqs.ts`. Only the obsolete `nothing else on the site carries a set price` clause
was omitted because the campaign sales page now shows a price. Other answers are source migration,
not a newly researched business-policy validation. No invented policy details. No visible em dashes.

## Behavior

- Placement: standard/recognition, FAQ, closing invitation, footer.
- Entry: quiet masked title rise and short per-row scroll entrances from the existing Terrene family.
- Active: first answer open; native grouped details permits one open item or all closed. Summary
  handles pointer, Enter and Space; the browser exposes expanded/collapsed semantics automatically.
- Exit: normal document flow into the existing cinematic closing. Latest explicit correction
  removes `Where next?` from FAQ and standard; only Section 09 owns that heading.
- Mobile: 20px gutters, introduction above the list, 16px text, generous full-width summary targets.
- Reduced motion: no GSAP entrance, no answer animation or icon transition. Same functional layout.
- No JavaScript: server-rendered disclosures remain interactive; the first answer is open.
- Dynamic height: ResizeObserver debounces downstream ScrollTrigger refresh. No extra pin, snap,
  wheel cancellation, focus jump, timed auto-close or forced scrolling.

## Exact files

New implementation: `components/gpt_FAQSection.tsx`, `components/gpt_FAQSection.module.css`,
`data/gpt_faqs.ts`. New verification: this folder and `gpt_verify_faq.cjs`.

Integration: `app/page.tsx`, `components/gpt_StandardRecognitionSection.tsx`,
`components/gpt_StandardRecognition.module.css`, `components/gpt_standardMotion.ts`,
`components/gpt_closingMotion.ts`. The only standard changes remove its displaced handoff and
associated animation. Main's duplicate top ID was removed; the hero anchor remains.
Subsequent Trust Chapter work removes the FAQ handoff markup/styles/tween and obsolete closing
selector too. The existing `../gpt_section08_verification/gpt_verify_standard.cjs` has been updated
for that layout and no-handoff correction; that browser suite was not run in this pass.

Documentation: root motion system/landing structure/handoff, SectionsToImplement read-first,
Section 08 brief and site_v2 project notes. Original application and website_advance unchanged.

## Checks

Passed `npm run typecheck` and `npm run build` in `site_v2`.
Passed `node gpt_faq_verification/gpt_verify_faq.cjs`: four tests cover exact question migration,
answer normalization, six real server-rendered disclosures with one initially open, placement,
single top anchor, focus/mobile/reduced-motion CSS and absence of FAQ pin/input interception.

These are NOT browser rendering or keyboard interaction tests. Under the latest browser rule,
no Playwright, Chromium or browser MCP was started. Visual fidelity at desktop/mobile widths,
keyboard interaction, disclosure resizing during scroll holds and closing-entry timing still
require authorized browser review. The previous Section 09 resize-regression limitation remains.
