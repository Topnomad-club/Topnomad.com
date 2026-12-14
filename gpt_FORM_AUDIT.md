# Form and campaign-flow audit

14 December 2026. Scope: `topnomad_com` only.

## Application map

This is a Next.js 16 / React 19 site. The homepage composes the cinematic sections,
campaign discovery, FAQ, journal and shared footer. Public service pages, the trip
catalogue, campaign sales pages, galleries and `/plan` share the dynamic gallery route
adapter through rewrites in `next.config.ts`. Commercial inventory, service choices,
countries and currency conversion live in `data/` and the campaign/trip modules.

All form implementations were located and traced:

| Form | Input and outcome |
| --- | --- |
| Plan My Trip | Seven paths, four stages, branch-specific questions, shared qualification/contact validation, Review, server action, optional email and qualified WhatsApp handoff. |
| Campaign destination selection | Native GET form carries the campaign slug and full/destination-only selection into `/plan`. |
| Catalogue search, sort and desktop/mobile filters | Query-backed filters, canonical NGN budget URLs, localized budget controls, country-based custom enquiry recovery. |
| Shared footer newsletter | Server action validates the address, adds a hosted contact when configured, or notifies the team for manual handling. |

The inspection included route adapters, entry links, shared controls, validation,
conditional fields, review/message formatting, draft handling, delivery failures,
configuration, accessibility hooks and existing verification documentation. Binary
media was inventoried as application assets; it was not regenerated or edited.

## Confirmed bugs fixed

| Area | Failure and repair |
| --- | --- |
| Newsletter network failure | An action rejection left “Sending” stuck. Catch failures, retain the address and release the control for retry. |
| Newsletter repeated submit | React state alone did not prevent two calls before rerender. Add a synchronous pending guard. |
| Newsletter acknowledgement | A successful HTTP response with no provider ID was treated as success. Require an acknowledgement ID. |
| Newsletter fallback wording | Emailing the team claimed the person was already on the list. Describe the outcome as a signup request. |
| Newsletter without hydration | Its client-only handler left a native GET form active. Disable submission until hydration and provide an email fallback. |
| Enquiry receipt | Another submit event from the receipt could resend the enquiry. Ignore submit while a receipt is present. |
| Failed enquiry delivery | The receipt removed the cached draft and offered no form retry. Preserve undelivered drafts and expose Review and retry email. Avoid claiming that an unacknowledged email definitely was not recorded. |
| Request-type chooser | Tapping the already-selected radio after returning to the chooser did not fire change. Handle its pointer activation too. |
| Campaign country/message mismatch | Edited countries could still produce the original destination-only message or claim the full package. Derive the handoff wording from the current countries. Explicit campaign changes reset the selection scope, including Mexico city-only requests. |
| Campaign destination mapping | A Zanzibar-only selection produced “Zanzibar”, which is not a selectable country. A single-country campaign now uses its actual country, including Tanzania and Mexico. Invalid destination IDs recover to the full campaign. |
| Date controls | Undecided/Clear immediately validated the previous value. Validate after the new value is committed; associate errors with the focusable control. Old dates no longer open an unusable historical calendar month. |
| Contact email | Pasted whitespace was rejected by the client despite server trimming; malformed domain dot sequences passed. Align the checks. |
| Catalogue budget | Invalid typed amounts could silently clear the filter through conversion. Show a validation error and keep the mobile Done action disabled while invalid. |

## Campaign-flow contract

- Entering a campaign initializes its country list.
- Continue, Contact, Review and Back/Edit preserve those countries and contact answers.
- Explicit country edits persist through the subsequent stages.
- Explicitly choosing a different campaign sets that campaign’s countries and departure
  window. Returning to the original campaign starts its full-journey scope, rather than
  reviving an earlier city-only selection.
- A destination-only selection retains its separate-quote wording when the selected
  country still matches. Edited selections are described as a separate quote when needed.
- The submitted country array matches the reviewed answers.

## Verification

- `npm run test:forms`: **50/50 passed**. Includes 18 new regression groups, all seven
  enquiry paths, six conditional services, all current campaign options, 29 completed
  campaign entry variants, explicit country edits, scope changes, malformed submissions,
  qualification, rate limits, newsletter failures and delivery acknowledgement.
- `npm run build -- --webpack`: passed, including TypeScript checking.
- Production HTTP regression: **9/9 passed**, including all campaign routes, native forms,
  search/filter behavior, aliases, `/plan`, galleries and media responses.
- Browser verification: **22/22 desktop/mobile campaign flows passed**, covering all six
  full campaigns, three destination-only selections, explicit edits to Japan/Ghana, and
  campaign switching from a Cancún-only enquiry. Each verifies Review and Back/Edit.
  Two further browser scenarios passed newsletter network recovery, country-search
  recovery and invalid-budget handling at 1440px and 390px. No page runtime errors.
  Reports and runnable scripts are in `gpt_forms_verification/`. Non-GET requests and
  WhatsApp navigation were blocked. Navigation prompts were suppressed between isolated
  scenarios; the leave-warning dialog itself was not part of acceptance.

Run the HTTP checks against a local server with:

```sh
GPT_TRIPS_VERIFY_URL=http://127.0.0.1:3188 node --test components/gpt_trips/gpt_trips_http.test.mjs
```

## Remaining external verification

The local shell has no `RESEND_API_KEY`, `RESEND_AUDIENCE_ID` or recipient override.
This does not establish the deployed environment’s configuration. Live sender verification,
team inbox receipt and hosted newsletter enrollment still need an approved delivery test.
No real enquiries, emails, subscriptions or WhatsApp messages were sent in this audit.
The current sender and default recipient were retained from the existing implementation.

The existing abuse guards are process-local, not a shared distributed limiter. The site
has no independent enquiry database: confirmed email and the visitor’s WhatsApp handoff
remain its delivery paths. An email timeout is an uncertain delivery outcome; retries can
produce duplicates. These are operational limits, not claims of end-to-end delivery.

The build reports an existing ignored parent-directory lockfile warning. The owned browser sessions and temporary production server were stopped. At the time of the form audit, no deployment, commit, push, image generation or edits to reference projects had been performed. The user subsequently authorized committing and pushing these repairs together with the mobile process follow-up.
