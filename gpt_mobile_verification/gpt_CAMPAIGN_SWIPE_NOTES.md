# Campaign Spotlights mobile swipe

22 December 2026. Requested: make Campaign Spotlights swipeable and simplify its
congested mobile next-trip preview.

| Before | After | Why |
| --- | --- | --- |
| Swipe detection only on the photograph | Gesture handling across the card and preview | Visitors can swipe where they are interacting. |
| Narrow preview wraps a long trip title | 44px photographic preview with an arrow; accessible name retained | Removes the cramped text stack and gives the main campaign more width. |
| Controls compete with the header link | Controls below the campaign, beside “Swipe to explore” | Keeps the mobile header and card clear. |
| Long transition after a swipe | Existing curved reveal settles in roughly 430ms on phones | Responsive gesture feedback while retaining the assigned campaign effect. |

Pointer capture begins only after horizontal intent, preserving link/preview taps.
Vertical gestures and pinch zoom keep their native browser behavior. Cancellation,
lost capture, secondary touches and the click generated after a horizontal drag are
handled. Autoplay waits while a gesture is active; manual swiping pauses it. Previous,
Next, Pause/Play, session selection and screen-reader announcements remain available.

Entry uses the existing campaign passage and title reveal. Active phone interaction
uses the existing curved photo mask at a quicker time scale. Exit remains normal
flow into the Journey chapter. Desktop retains its existing layout and timings.
Reduced-motion swipes select instantly. Without enhancement, all campaigns remain
readable in the existing static fallback; the swipe cue is hidden.

Verification:

- TypeScript and production webpack build passed.
- 29 campaign/catalogue regressions passed. The existing source assertion was updated
  to reflect the requested mobile controls position below the card.
- Chromium touch emulation passed at 320/390/430px, including reduced motion at 430px:
  forward/backward swipes, vertical page scrolling without changing campaigns,
  uncluttered preview, controls below the card, one-step preview taps, trip-link taps,
  no horizontal overflow and no page runtime errors.
- The 390px composition was captured and visually inspected. Evidence is in
  `gpt_campaign_swipe_report.json`; the local capture is `gpt_campaign_swipe_390.png`.

Run against the production app on 127.0.0.1:3187:

```sh
node gpt_mobile_verification/gpt_campaign_swipe.cjs
```

This is Chromium emulation, not physical iOS/Android certification. No real enquiry
submissions were made. Changes are local; this follow-up has not been committed or pushed.
