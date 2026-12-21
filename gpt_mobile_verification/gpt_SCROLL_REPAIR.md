# Mobile scroll repair

14 December 2026. The .com source is in topnomad_com. This pass addresses scroll stability across the homepage.

## Reproduced failure

The production build was run in an isolated Chromium browser with touch-enabled 360, 390 and 430 px viewports and a 1440 px desktop viewport. The script changes the viewport height at the same width to model the resize events sent when mobile browser controls move.

Before the repair, each mobile run caused 56 Journey story mutations as it was torn down and recreated during height changes. Closing-section scroll positions moved backwards by 587 px at 360, 488 px at 390 and 235 px at 430. The desktop control had zero rebuilds and no scroll displacement.

## Repairs

- Journey rebuilds only for a new phone width. Desktop resizing keeps its existing behavior. An obsolete asynchronous rebuild cannot take ownership after a later rebuild.
- Phone story selection no longer toggles between layouts when toolbar height crosses the former 600/620 px media-query thresholds. Initial short-screen fallback is retained.
- The Campaign and Closing short chapter pins run on desktop. Phone entries and exits use native flow while the existing Journey, People and image transitions retain their own choreography.
- Height-change notifications request safe refreshes for the FAQ and chapter content, deferring refresh until scrolling has stopped.
- Mobile root scroll behavior is native. Explicit user-initiated navigation retains its own scrolling behavior.
- The Africa handoff measures its actual stable stage and follows phone scroll progress directly. Desktop retains its existing easing.

## Evidence and scope

Run the isolated regression with `node gpt_mobile_verification/gpt_scroll_stability.cjs --assert`. Add `--short` for the 375 × 667 phone with toolbar changes across the former height thresholds.

Baseline measurements are in gpt_scroll_before.json. The assertion pass records gpt_scroll_after.json. The script checks each boundary from Journey through Closing, genuine Chromium touch gestures, and landscape/tablet/desktop resizing. These are viewport emulation checks. Safari, Firefox and physical-device smoothness need separate device verification.

## Verification results

The production build and TypeScript check passed, with 19 catalogue regressions passing. The repaired 360, 390, 430 and 1440 px runs had zero Journey rebuilds and zero final scroll displacement at all seven sampled boundaries. A 375 × 667 run also passed while resizing through 589 px, below the former story thresholds. Direct Chromium touch events scrolled in both directions, and landscape, tablet and desktop breakpoint transitions remained free of horizontal overflow or runtime errors.

An additional 18 slow-forward and forceful-reverse touch gestures passed across nine sections from Hero/Africa through Closing. Sampled scroll events did not reverse against the gesture direction. Details are in gpt_scroll_gestures.json.
