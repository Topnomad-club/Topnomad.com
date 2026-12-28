# Campaign developer pack implementation, 28 December 2026

The 13 flyer campaigns use the existing campaign template. Six existing entries were updated and seven added. Existing China services remain separate. No duplicate campaign entries were created. Original flyers are lossless WebP with photographic crops for covers. All 13 supplied QR codes were decoded and matched to their intended routes. Old Cancún URLs redirect to the new flyer slug.

Source facts govern dates, prices, payment deadlines and inclusions. Prices support NGN and USD source currencies. Retreat duration and detailed inclusions remain unconfirmed instead of being invented. December deadlines identify the first instalment, not final payment. Africa offers say From. Canton Fair is visa assistance with separate normal and express fees, not an inclusive travel package. Embassy fees and travel add-ons are separate. Embassy approval and independent WYD organiser disclaimers are included.

Named trip enquiries preserve campaign countries. Canton Fair enters the visa form with China selected. The recurring China page contains four offers across Travel and Education, with no Canton Fair or NGN 520,000 entry. Club configuration redirects legacy campaign paths to the .com website; its independent design is untouched.

The supplied 58.2-second landing film replaces the old film without changing its choreography. Desktop keeps 1280x720 at 30fps; mobile uses 960x540 at 30fps. VP9 versions reduce the supplied file size by 38.1% desktop and 59.3% mobile. H.264 MP4 fallbacks support other browsers. Encoding is lossy, tuned for visual quality. Responsive posters were extracted from the new supplied film. The original input remains unchanged. Exact metadata and browser decode results are in the video reports.

Validation: production build; 57 form/catalogue tests and eight analytics tests; 12 mobile trip flows with correct countries and no answer scroll jumps; 13 HTTP pages, flyer files and QR targets; old Mexico aliases; mobile and desktop layouts; both responsive video sources loaded and decoded. No enquiries or analytics events were sent by browser checks. Browser captures, extracted intermediates, logs and raw input files are excluded from commits.

## Mobile follow-up

The entire Campaign Spotlights photo frame, including its headline, is now an accessible trip link. It uses the existing page transition and return-focus flow. The parent swipe recognizer still suppresses navigation after a horizontal drag. No motion family or canonical reveal was added.

The mobile asset pipeline creates focal-point crops for all 14 spotlight entries, including China, and square hero crops for the campaign pages. The smallest source images are never upscaled by the pipeline. Mobile sources use explicit picture media queries and width descriptors, avoiding a desktop image preload on phones. Narrow next-card previews use tall strip crops with a native-resolution cap, preserving vertical detail rather than stretching a small thumbnail. Flyer sections and their full-resolution links were removed from all campaign pages at the owner’s request. Unused mobile flyer variants were removed. These assets are local refinements of existing images, not newly generated illustrations. Live price labels and metadata now use “per person” at the owner's request.

The mobile browser check covers image taps, headline taps, real CDP touch swipes and correct responsive source selection at 360, 390 and 430px. Both normal and reduced motion are exercised. Representative campaign heroes are decoded on mobile, and flyer sections are verified absent. See `gpt_MOBILE_ASSET_REPORT.json` and `gpt_MOBILE_SPOTLIGHT_REPORT.json`.

## Valentine mobile scroll repair and flyer removal

The Dubai/Qatar deck's readable cards exceeded the old 280–320px mobile stage. Its overflow protection therefore disabled stacking. The stage now derives its height from the natural card content, capped by viewport space after the chapter heading and padding. The overflow fallback remains for enlarged text and constrained viewports. Single-card journeys use a scroll-driven deal entrance without a redundant pin. Existing entry, exit and reduced-motion behavior remain. Browser checks at 360x780, 390x844 and 430x932 verify forward and reverse card movement, complete content and no horizontal overflow; reduced motion keeps readable static cards.

Flyer sections, thumbnails and full-size links are removed from all campaign page interfaces at the owner's request. Unused mobile flyer assets are excluded. Supplied originals remain source references. The HTTP checks verify all 13 pages have no flyer section. See `gpt_VALENTINE_MOTION_REPORT.json`.
