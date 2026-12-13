# Top Nomads SEO release

Canonical origin is `https://www.topnomads.com`. The public index is the homepage, trip catalogue, six trip pages, China travel services and the travel services hub with nine individual service pages. The enquiry form, filtered catalogue views, and standalone galleries remain available through links and carry `noindex`. Gates on this page record SEO work for this release and do not substitute for access to Search Console or Vercel.

## Service search expansion, 13 December 2026

The .com project uses https://www.topnomads.com after the client corrected the singular domain. Exa research and query-to-page mapping are in [Search research](gpt_SEO_RESEARCH.md). The service pages use the approved service scope from Plan My Trip, carry distinct metadata and schema, and preserve qualification before WhatsApp. The footer links to the service hub and Google’s official favorites preference tool. The club project was not edited.

## Crawlability audit

The quoted §6 checklist was not found in the workspace. The six checks below cover the crawlability failures observable for this site over HTTP.

| Failure mode | Production baseline | Candidate change |
| --- | --- | --- |
| Inaccessible pages, redirect chains and soft 404s | The three legacy redirects worked and an unknown trip returned 404. The sitemap used the redirecting apex host. | Align canonical URLs with the live `www` host and test redirects and real 404s. |
| Conflicting crawl and indexing directives | Robots.txt prevented crawlers from reading the enquiry form's `noindex`. Filters and galleries lacked an exclusion. | Allow crawlers to read `noindex` on utility pages. Use headers on previews and noncanonical hosts. |
| Duplicate URLs and wrong canonicals | Home lacked a canonical. Campaigns canonicalized to the apex. Facets and internal rewrite URLs could be indexed separately. | Give public pages one canonical. Exclude facets, galleries, forms and internal rewrite URLs. |
| JavaScript-only headings, metadata, or links | Homepage and catalogue exposed real links in the initial response. | Assert metadata in the head, an H1 in raw HTML and the public links with a social crawler user agent. |
| Orphaned content or sitemap drift | The catalogue linked to China but the sitemap omitted it. | Check the sitemap against public destinations discovered in the catalogue. Require each to return an indexable canonical response. |
| Environment leakage and duplicate hostnames | The app had no preview-specific headers. Actual Vercel preview protections were not visible under the available account. | Use `VERCEL_ENV`, require the production host, and omit the sitemap on previews. |

Public baseline ran on 10 December 2026 before the candidate changes. Nine of 38 checks passed under the initial audit contract. The remaining failures included canonical, sitemap, utility-page indexing, and schema checks. The HTTP audit now has additional assertions for sitemap inventory, social previews and the apex redirect.

[Google crawlability and indexing](https://developers.google.com/search/docs/fundamentals/get-started) · [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [Google structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)

## Run the audit

Use Node with native fetch. The script checks the public site by default and exits nonzero on a failure.

```sh
npm run seo:audit
GPT_SEO_URL=https://your-preview.example GPT_SEO_MODE=preview npm run seo:audit
```

For local preview testing, build and serve with no production indexing variables. Run the audit with `GPT_SEO_URL=http://127.0.0.1:3187 GPT_SEO_MODE=preview`. For a local production simulation, build and serve with `GPT_ALLOW_INDEXING=true`, then run with `GPT_SEO_URL=http://127.0.0.1:3187 GPT_SEO_HOST=topnomads.com`. A Vercel preview remains opted out even if the self-host override is set. Production on Vercel requires the standard `VERCEL_ENV=production` variable. [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables)

## Release dependencies

- [x] Audit the current production HTTP responses and record the baseline.
- [x] Implement canonical production indexing, preview exclusion, metadata, sitemap coverage and truthful server-rendered JSON-LD.
- [x] Run the local production and preview audits. The production build passed 39/39 checks on the canonical host and 38/38 on a simulated preview alias. Five environment policy cases, 19 catalogue tests and nine HTTP route regressions also passed.
- [x] Push the approved SEO expansion to the .com main branch. Commit 8dfa746 deployed at https://www.topnomads.com and the live HTTP audit passed 63/63 checks on 13 December 2026.
- [ ] Check a Vercel preview URL, including a branch or custom preview alias. Requires access to the Top Nomads Vercel team or a preview URL from its owner.
- [ ] Verify the canonical host in Search Console, submit `https://www.topnomads.com/sitemap.xml`, and inspect Home, Trips, China and a representative trip. Requires verified Search Console access.
- [ ] Record live indexing coverage and Core Web Vitals. Check the deployed structured data using Google's tool for supported features and the Schema.org validator for the travel-specific types.
- [ ] Confirm how the full address should be published before adding locality or coordinates. Confirm launch inbox delivery separately from SEO. [Migration readiness](gpt_MIGRATION_READINESS.md)

## Verification of the .com expansion

The final production webpack build and TypeScript checks passed. The expanded HTTP audit passed 62/62 checks with the www.topnomads.com host and 61/61 on a simulated preview host. It covers all 19 public URLs, server-rendered content, unique metadata, social previews, service enquiry context, canonical sitemap coverage, honest schema prices, internal aliases and 404 behavior. The 19 catalogue and three mocked Resend tests passed.

The changes were pushed in commit 8dfa746 and the live production audit passed 63/63 checks on 13 December 2026. New service-page layouts were checked through source, server rendering and build output. A browser visual pass has not been performed for these pages. Search Console, Bing verification, ranking measurements and confirmation that Google lists the site in its favorites tool remain external dependencies.
