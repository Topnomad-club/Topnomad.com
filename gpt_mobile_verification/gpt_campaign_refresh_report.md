# Campaign discovery and China detail

The homepage Campaign Spotlights now begins with the three currently published departures. The catalogue presents those packages in three columns on larger screens and two on phones. The Special campaigns group follows the trip results. Its covers lazy-load into stable image placeholders, and the text and actions are available as soon as the page renders. On phones, the China service feature spans the row above the Turkey and The Gambia galleries.

The manual featured opening has a larger photograph and two directional controls. The China page uses the package campaign navigation, cinematic photography and Raleway headline hierarchy. Its three service surfaces follow the visual language of the Journey Deck and group the five supplied offers by purpose. China prices and service terms come from the existing offer data and campaign wording.

## Checks

- Chromium viewport emulation at 360, 390, 430, 820 and 1440 px with reduced motion. The homepage chooser and package actions, featured wrapping, gallery links, special campaign cover loading, five China enquiry actions, return focus and horizontal overflow were checked against the production build.
- Typecheck and production webpack build passed. All 19 catalogue regressions, 10 campaign enquiry regressions and seven catalogue HTTP regressions passed. The isolated preview used the test country header for the Nigeria HTTP checks.
- This pass does not cover physical devices, delivery, or deployment.

## Captures

| Surface | Phone | Desktop |
| --- | --- | --- |
| Featured trip | [390 px](gpt_campaign_refresh_featured_390.png) | [1440 px](gpt_campaign_refresh_featured_1440.png) |
| Special campaigns | [390 px](gpt_campaign_refresh_specials_390.png) | [1440 px](gpt_campaign_refresh_specials_1440.png) |
| China opening | [390 px](gpt_campaign_refresh_china_390.png) | [1440 px](gpt_campaign_refresh_china_1440.png) |
| China services | [390 px](gpt_campaign_refresh_china_services_390.png) | [1440 px](gpt_campaign_refresh_china_services_1440.png) |
