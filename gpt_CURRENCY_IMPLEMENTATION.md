# Country-based display currency

Implemented in v1 only, 23 November 2026. v2 is unchanged.

## Behaviour

- Published campaign prices remain NGN 6,500,000 per person in `lib/gpt_campaigns.ts`.
- Nigeria sees NGN, the US sees USD, euro-area countries including Germany and Bulgaria see EUR, and China sees CNY. An explicit ISO country map covers other supported markets. Missing/unmapped countries default to USD.
- Vercel's trusted `x-vercel-ip-country` header supplies coarse country detection. No GPS prompt, location permission, browser-language guess, third-party IP lookup, or location storage is used.
- Other hosts require `GPT_TRUSTED_COUNTRY_HEADER` naming a header their trusted proxy overwrites. Without that configuration they safely show USD. Do not expose an unsanitized client-controlled header as authoritative geolocation.
- Collection featured price, cards, budget fields/chips, sales offer, full-journey request summary, optional deposits and campaign metadata use the same request-scoped pricing snapshot.
- Application budget labels convert their existing USD thresholds. Submitted band IDs and qualification/routing rules are unchanged. If conversion fails, these labels explicitly retain their original USD denomination rather than silently changing qualification thresholds.
- The homepage remains statically generated. Only the catalogue/campaign and application routes resolve personalized pricing on the server. No client geolocation fetch or post-hydration currency flash is added.
- No manual currency selector or checkout/payment integration is introduced. These are display estimates; the team confirms the payment quote on WhatsApp.

## Automatic market rates

Source: [ExchangeRate-API open endpoint](https://www.exchangerate-api.com/docs/free), `https://open.er-api.com/v6/latest/USD`.

- No API key or paid subscription is required for this endpoint. Its published rates update once daily, not on every market tick.
- A shared Next.js fetch cache revalidates hourly. React request memoization deduplicates pricing and metadata reads during a server render. Country-specific results are not put into the shared rate cache.
- NGN amounts convert via `NGN amount / NGN-per-USD * target-per-USD`.
- Only the selected display conversion factors and timestamp reach the client, not the full provider rate table. Per the November 25 copy cleanup, pricing explanations, conversion disclaimers and visible rate dates are removed. Only the free provider's required attribution link remains in the footer (or at the application page's end), not beside prices. Automatic conversion is unchanged.
- Responses require a successful USD base, positive finite NGN rate, and a timestamp no more than 72 hours old or ten minutes ahead. Requests time out after 2.5 seconds.
- A validated in-process last-known snapshot can bridge a temporary failure for at most 72 hours. Next's persistent fetch cache also provides cached responses across requests. The in-process fallback is not durable storage and is unavailable after a cold start.
- With no usable rates, NGN campaign prices remain exact. Non-NGN campaign prices say `Price on request`; budget inputs are unavailable, and inventory remains browsable. Never substitute a made-up exchange rate or relabel the NGN amount as another currency.
- Amounts respect currency minor-unit precision (NGN uses the existing whole-naira presentation). Extra-long amounts can wrap within their existing layout.

## Budget and history semantics

Enhanced/saved filter URLs retain canonical NGN `min`/`max` values, including decimal precision when needed. Visible inputs and chips use the detected display currency. Matching compares rounded display amounts so setting a budget to the exact displayed price includes that package.

Native GET filter forms additionally submit `budgetCurrency`; the server converts those local bounds back to canonical NGN. On hydration, that URL is replaced with its canonical form before history traversal. Existing NGN filter links remain supported. Search, facets, sort, and contextual Back remain unchanged.

## Focus repair

The collection search's page-wide input outline previously protruded beyond its rounded wrapper. Its focus indication now follows the complete rounded control via `:focus-within`; the inner input rectangle alone is suppressed. The submit button retains a distinct inset keyboard focus outline. No animation or layout changes were needed.

## Files

- `lib/gpt_currency.ts`: country map, validation, formatting and budget conversion.
- `lib/gpt_currencyServer.ts`: trusted country headers and cached live rates.
- `components/gpt_currency/gpt_Currency.tsx` and `gpt_Currency.module.css`: SSR-compatible context, amounts and rate attribution.
- `app/gpt_campaigns/[gpt_slug]/page.tsx`, `app/apply/page.tsx`: request-scoped pricing boundaries and metadata/native filters.
- `components/gpt_trips/gpt_TripsIndex.tsx`, `gpt_tripCatalogue.ts`, `gpt_TripsIndex.module.css`: localized collection/filter UI, matching and search focus repair.
- `components/gpt_campaign/gpt_CampaignSalesPage.tsx`, `gpt_CampaignRequest.tsx`: localized offers, summaries and deposits.
- `lib/content.ts`, `components/apply/ApplyPage.tsx`: presentation-only application budget conversion.
- `.env.example`: optional trusted-proxy country header documentation.
- `lib/gpt_currency.test.mjs`, `components/gpt_currency/gpt_currency_http.test.mjs`, and updated migration tests: automated coverage.

## Verification and limitations

Passed: typecheck; 8 currency/rate unit checks; 16 migration/SSR checks including currency and focus-regression coverage; 16 existing campaign checks; 5 currency HTTP groups; 7 existing migration HTTP groups; and 11 shared v1/v2 motion/WhatsApp regression checks (read-only against v2).

The final production build passed with `npm run build -- --webpack`. A preceding Turbopack build passed before the final focus CSS edit; rebuilding that CSS later hit this environment's `binding to a port: Operation not permitted` restriction in Turbopack's worker, even on retry. The supported Webpack build compiled the final CSS, typechecked and generated the production routes successfully. The project build script itself was not changed.

HTTP tests simulate country headers only on an isolated local test server configured with `GPT_TRUSTED_COUNTRY_HEADER=x-gpt-test-country`; that test header is not a production setting. No browser automation is authorized for this task, so keyboard appearance, hydration interaction and responsive visual checks are not claimed as browser-verified. The mechanical design scan reported no findings.

The public domain's response headers identify Vercel, which supplies the supported country header automatically. Actual hosting-edge country detection must still be confirmed after deployment; local tests simulate that input rather than visiting through multiple countries. VPNs and proxies can change the inferred country. Market estimates do not include card-provider fees, payment spreads or a guaranteed settlement rate.
