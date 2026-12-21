# April campaign verification

Zanzibar, Egypt and Morocco use the existing priced campaign sales page. Each gets a View trip link in the six-trip catalogue and homepage Spotlight chooser, plus a gallery and Plan My Trip handoff. The supplied flyer terms are seven days in April 2027, ₦3,000,000 per person sharing with instalments available, return flights, hotel accommodation, visa processing and a full itinerary. Exact dates and day-by-day schedules were not supplied. China still leads to its dedicated service page.

The featured carousel advances every three seconds when visible and available for playback. It pauses for hover, focus on trip content, background tabs, route transitions, and reduced motion. The previous and next arrows remain available.

## Evidence

- Chromium emulation at 360, 390, 430, 820 and 1440 px checked the three sales pages, featured navigation, inventory ordering, price and enquiry links, and horizontal overflow. At 390 px, normal-motion checks covered three-second advance, manual pause and resume, and the Morocco handoff into Plan My Trip. At 1440 px, the homepage chooser linked to all three sales pages.
- Typecheck, production webpack build, 19 catalogue tests, 10 campaign enquiry tests and eight production HTTP tests passed. The preview used the Nigerian test market for price assertions. The browser checks covered the quote flow up to form entry and used no real submissions.

| Surface | Phone | Desktop |
| --- | --- | --- |
| Featured | [390 px](gpt_april_featured_390.png) | |
| Zanzibar | [390 px](gpt_april_zanzibar_390.png) | [1440 px](gpt_april_zanzibar_1440.png) |
| Egypt | [390 px](gpt_april_egypt_390.png) | [1440 px](gpt_april_egypt_1440.png) |
| Morocco | [390 px](gpt_april_morocco_390.png) | [1440 px](gpt_april_morocco_1440.png) |

## Cover photography

- Jambiani shoreline, Zanzibar. [Aron Marinelli, Unsplash](https://unsplash.com/photos/a-person-standing-on-a-beach-with-a-sailboat-in-the-background-CWbE5dUEhpE)
- Giza pyramids, Egypt. [Unsplash](https://unsplash.com/photos/three-pyramids-stand-in-a-desert-landscape-ER37sUV9Zzc)
- Bahia Palace, Marrakesh. [Val Vesa, Unsplash](https://unsplash.com/photos/people-gathered-in-a-courtyard-with-ornate-architecture-AGYIFWzTm1I)
