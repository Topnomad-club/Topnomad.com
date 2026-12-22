# Package value beside the price

22 December 2026. Visitors were reading the trip prices as flight-only costs. The
owner requested a clear, compact description of the whole package with no bullets,
and confirmed transfers belong in the shared package template. Visible site copy
must use no em dashes.

| Before | After | Why |
| --- | --- | --- |
| Duration followed by a bare price | “Flights, stays, tours & transfers”, followed by “All for” and the price | Explains the value at the decision point. |
| Light price styling | Stronger amount, green inclusion text and a quiet divider | Adds emphasis without pills, bullet lists or another box. |
| Transfers missing from the current service data | Transfers included in all six package records and detail descriptions | Reflects the owner’s confirmation and keeps template icons/copy consistent. |

The value statement is derived from confirmed service IDs. It appears in all
catalogue cards and the featured-trip area. Existing per-person/sharing qualifications,
amounts, localized currency, dates, payment terms and visa wording remain accurate.
The detail-page service diagram automatically receives the additional transfer item.

The copy is static, using the existing card entry and native-flow exit. Mobile retains
the two-column catalogue with a 14px minimum inclusion font and natural wrapping.
Reduced motion retains the full copy. No new animation or asset was introduced.

The production-copy scan found one visible em dash in the date-picker helper and
replaced it with sentence punctuation. Remaining source matches are internal comments,
not rendered copy. Browser checks confirm no em dashes in the catalogue or sampled
trip-detail text.

Verification:

- Production webpack build, including TypeScript, passed.
- 51 form/catalogue/delivery regression groups passed. The older assertion excluding
  transfers was updated to the owner’s confirmed inclusions; four-service template
  coverage is retained using a separate fixture.
- Nine production HTTP regression groups passed.
- Chromium layout checks at 360/390/430/1440px passed for all six cards: accurate
  inclusions, correct copy/price order, readable sizing, no package/page overflow,
  no em dashes and no page runtime errors. The detail template’s five service items,
  including transfers, were also verified at 390/1440px.
- Desktop and phone captures were visually inspected.

Evidence: `gpt_package_value_report.json`, `gpt_package_value_390.png` and
`gpt_package_value_1440.png`. Run against the production app on 127.0.0.1:3187 with
`GPT_TRUSTED_COUNTRY_HEADER=x-gpt-test-country`:

```sh
node gpt_mobile_verification/gpt_package_value.cjs
```

This follow-up and the preceding Campaign Spotlights swipe changes remain local.
No real enquiries were sent. The temporary test server has been stopped.
