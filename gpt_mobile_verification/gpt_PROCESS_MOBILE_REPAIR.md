# Mobile process movement and scroll stability

14 December 2026. Requested follow-up: remove process Pause/Play, slightly speed up
its movement, and repair the mobile scroll glitch through the following Standard chapter.
Applied Emil design-engineering guidance: short interruptible opacity/transform transitions,
immediate keyboard actions, reduced-motion support and stable layout geometry.

| Before | After | Why |
| --- | --- | --- |
| Pause/Play control beneath process | Removed | Requested mobile interface change. |
| Abrupt card replacement | 260ms opacity transition and 6px settle | Smooth, interruptible movement; existing grid reserves the tallest card’s height. |
| Autoplay every 3800ms | Every 3200ms | Slightly faster reading cadence. Manual selection stops autoplay; focus, visibility and reduced-motion guards remain. |
| Height-only viewport changes moved the next section about 824px | Zero measured movement at 360/390/430px | Freeze the measured small-viewport unit for each phone width. |

## Reproduction and root cause

Changing the emulated phone viewport from 844px to 766px changed Process and Standard
from 844px to 766px, while the cumulative viewport-relative heights of preceding sections
moved Standard’s document position by 823.703125px. `scrollY` remained unchanged, so a
scroll-position-only test missed this content jump. The new regression records section
positions as well as scroll offsets.

`gpt_MobileViewport.tsx` measures 100svh on homepage mount and real width changes.
Homepage viewport-based chapter dimensions use this measured unit while the phone width
is unchanged. Orientation and desktop transitions remeasure or restore native CSS units.
Without JavaScript and on desktop, the CSS falls back to the original svh dimensions.
The viewport probe does not participate in document flow. It is removed with the homepage.

The scope includes upstream chapter CSS because those dimensions caused the cumulative
shift at Process and Standard. Assigned reveal mechanics, desktop timelines and image
assets are retained. Section entry/exit remain in the existing native scroll flow; no new
pin, scroll lock, touch interception, or canonical text reveal was introduced.

## Verification

- Production webpack build and its TypeScript check passed.
- 50 form/catalogue/delivery regressions passed again; the preceding form audit also
  records nine passing HTTP checks and 22 passing browser campaign flows.
- Two measured-viewport unit tests pass: height-only changes are ignored; width changes,
  desktop recovery and cleanup work.
- Chromium touch emulation at 360/390/430px: no Pause/Play, 260ms transition, stable card
  and following-section geometry, zero displacement at every sampled height-only resize,
  and 12 forward/reverse gestures without direction reversals or runtime errors.
- Normal/reduced-motion browser checks: 3.2-second autoplay, immediate keyboard selection,
  no autoplay with reduced motion, stable Standard picker height, portrait/landscape/desktop
  transitions and no horizontal overflow or page errors.

Commands (start a production server on 127.0.0.1:3187 first):

```sh
node --test gpt_scripts/gpt_mobile_viewport.test.mjs
node gpt_mobile_verification/gpt_process_scroll.cjs --assert
node gpt_mobile_verification/gpt_process_behaviour.cjs
```

Evidence: `gpt_process_scroll_before.json`, `gpt_process_scroll_after.json` and
`gpt_process_behaviour.json`. Browser tests use isolated Chromium emulation; physical
phones, iOS Safari and Firefox are not certified by this pass.
