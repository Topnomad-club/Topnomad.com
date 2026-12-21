# Homepage hero loading and refresh

The old cover appeared after hydration and waited for the hero image before a delayed animation started. The green cover and white mark choreography now begin during HTML parsing. The image and framework scripts load in parallel. The reveal keeps the bottom-left conic wipe and the paired headline blocks.

The branded opening holds for 500 ms on a fast load. The responsive image can delay the wipe only until 1.2 seconds after the bootstrap starts. If the application scripts never hydrate, the bootstrap removes the cover at 2.3 seconds. Reduced-motion and no-JavaScript visits use the static hero.

## Verification

- Isolated Chromium covered fresh load and top refresh at 390 × 844 and 1440 × 900. The browser held back the framework scripts to confirm the cover was visible and the marks animated before hydration.
- Mobile checks covered return from Plan My Trip with restored focus, deep FAQ refresh with preserved scroll, slow or failed image loading, blocked hydration, reduced motion and JavaScript disabled.
- The production webpack build, TypeScript and eight HTTP regression checks passed. Verification used viewport emulation.

| State | Phone | Desktop |
| --- | --- | --- |
| Fresh loader | [390 px](gpt_hero_loader_fresh_390.png) | [1440 px](gpt_hero_loader_fresh_1440.png) |
| Top refresh loader | [390 px](gpt_hero_loader_refresh_390.png) | [1440 px](gpt_hero_loader_refresh_1440.png) |
| Settled hero | [390 px](gpt_hero_loader_settled_390.png) | [1440 px](gpt_hero_loader_settled_1440.png) |
