/* ==========================================================================
   CONTENT — authority §36.
   "Do not hard-code every section into one enormous component. Create
   reusable data structures for navigation, tours, services, academy stages,
   route destinations and journal entries. Then render them through focused
   components."

   Copy is approved material carried from the V3 build and the brief. Authority
   §12: "Do not invent business claims or alter approved copy simply to fill a
   layout."

   Standing constraints that govern every string in this file:
     · pricing — strategy review item 14 (16 Sept) partially overrides the
       original quote-first rule: the four FIXED, pre-designed tours (TOURS
       below) may carry a "from" price, because they are not custom-quoted.
       Bespoke trips, group/event enquiries, Academy and solo services stay
       quote-only — every CTA on those still leads to an enquiry, no
       exceptions. The client supplied exactly one figure, "$75.45", for the
       entry-level tour only (TOUR-01); the other three tours span a full
       day to three days and were given no figure, so none is shown for
       them — see the note above the TOURS array.
     · proof — strategy review item 15 (16 Sept) narrows, but does not lift,
       the original "no fabricated proof" rule. The client supplied
       exactly two real, named partners (see PARTNERS) and nothing else —
       real partner names are now permitted because these two are real and
       client-supplied, not invented to fill a layout. Counters and
       testimonials remain forbidden outright: the client supplied none, and
       none may be fabricated, estimated or placeholdered to stand in for
       them. Do not add a third "kind" of proof (a trips-run figure, a
       years-operating figure, a photo credited as a past trip) without the
       client supplying it first.
     · Academy says PREPARE and TRAIN, never CERTIFY
    · no em-dashes in visitor-facing copy (founder's revision list item 1,
      16 Sept): commas, colons, semicolons or full stops instead
   ========================================================================== */

/* --- Navigation ------------------------------------------------------
   23 November: Trips is a separate collection. Homepage chapters after
   Story are unmounted except Closing and Footer, so their old anchors
   must not remain in shared navigation. About us retains the approved
   Story heading; Contact targets the retained Closing invitation.
   Root-qualified anchors also work from the new campaign routes. */
export const NAV = [
  // Current v1 scope: removed homepage chapters must not leave dead menu links.
  { label: "Trips", href: "/campaigns" },
  { label: "About us", href: "/#story" },
  { label: "Contact", href: "/#enquire" },
] as const;

/* No `href` — every CTA on the page opens the enquiry sheet directly rather
   than navigating anywhere (client's direction, 25 Aug: every button leads
   to the one form). See components/enquiry/. */
export const NAV_CTA = { label: "Plan your trip" } as const;

/* --- The four trust points, as marginalia (§14) ---------------------- */
export const TRUST = [
  {
    title: "Vetted & local",
    body: "Trusted partners and an on-the-ground team in every location we operate.",
  },
  {
    title: "Flexible & clear",
    body: "Easy date changes, and a cancellation policy written in plain language.",
  },
  {
    title: "Responsive",
    body: "Fast replies before you travel; someone reachable while you are there.",
  },
  {
    title: "Done for you",
    body: "Research, bookings and quality control all sit on our side of the line.",
  },
] as const;

/* --- Tours (§16–18) --------------------------------------------------
   TOUR-03 keeps its asset ID although its visual concept changed from a
   doorway to Lagoon Passage (§39). Do not rename the asset.

   `fromPrice` — strategy review item 14 (16 Sept). The client supplied one
   figure, "starting from $75.45", for four tours that range from a half day
   to three days. Attaching that number to all four would state a price for
   the 3-day route the client never gave, which §12 forbids outright. It is
   set on TOUR-01 only — the half-day entry-level trip a "starting from"
   floor most plausibly describes — and left unset on TOUR-02 through
   TOUR-04. Do NOT add a price to the other three without a real figure from
   the client for each.

   The field is optional (`readonly fromPrice?: string` on the `Tour` type
   below) rather than present-but-empty on every record, so a tour without
   one renders no price at all — TourAtlas checks `tour.fromPrice` and skips
   the element entirely rather than falling back to a placeholder. */
type Tour = {
  readonly id: string;
  readonly seq: string;
  readonly title: string;
  readonly place: string;
  readonly length: string;
  readonly body: string;
  readonly image: string;
  readonly alt: string;
  readonly fromPrice?: string;
};

export const TOURS: readonly Tour[] = [
  {
    id: "TOUR-01",
    seq: "01",
    title: "Canopy & Coast",
    place: "Lagos",
    length: "Half day",
    body: "A morning above the treeline and an afternoon at the water, with the drive between them timed so you are never sitting in the worst of the traffic. The easiest first day for anyone who has just landed.",
    image: "/assets/TOUR-01.png",
    alt: "A rope-and-plank walkway running high through rainforest canopy, one figure walking ahead in morning haze.",
    fromPrice: "$75.45",
  },
  {
    id: "TOUR-02",
    seq: "02",
    title: "Makers & Markets",
    /* Lagos → Turkey, client direction 31 Oct (flyer round). The body copy
       and alt text carry no city name, so only this field changed. */
    place: "Turkey",
    length: "Full day",
    body: "A culture you experience through your hands. Studios, workshops and the cloth markets, with introductions arranged in advance so you are a guest rather than a customer. The day people most often ask us to run again for someone else.",
    image: "/assets/TOUR-02.png",
    alt: "Hands sorting through a deep stack of folded printed fabrics in a shaded market stall.",
  },
  {
    id: "TOUR-03",
    seq: "03",
    title: "Canal and Calm",
    place: "Shandong, China",
    length: "Full day",
    body: "A quiet Shandong destination for travelers who need to slow down, breathe and experience China beyond the usual itinerary.",
    image: "/assets/TOUR-03.png",
    alt: "A traveller with a backpack and camera pausing on a canal-side path in Shandong, China, watching a wooden boat drift beneath a stone bridge lined with willow trees.",
  },
  {
    id: "TOUR-04",
    seq: "04",
    title: "The Rock Road",
    place: "Abuja & beyond",
    length: "3 days",
    body: "Out of the capital city, Abuja and into the landscapes, with the stays checked in person and the driving broken up so the road is part of it rather than the price of it. Our longest standing route.",
    image: "/assets/TOUR-04.png",
    alt: "An empty tarmac road running toward a vast granite monolith under a wide sky.",
  },
] as const;

/* --- Groups & events --------------------------------------------------
   Approved copy carried from V3. The old "Groups & events" kicker is gone:
   the radical brief §1 bans the repeated tiny label above every component,
   and the heading already says what this is.                             */
export const GROUPS = {
  title: "Bring the whole delegation.",
  body: "Conference leisure days, family reunions, team offsites and milestone trips. Group logistics are where shared itineraries usually come apart: one contact, one plan, and everybody moving together is the whole job.",
  cta: "Plan a group trip",
  image: "/assets/GROUPS-01.png",
  alt: "Three travellers boarding a plain white coach on a tree-lined street, seen from behind, mid-movement.",
  w: 1536,
  h: 1024,
} as const;

/* --- Academy stages (§20) --------------------------------------------
   Stage names set by the client: Prepare → Learn → Practise → Lead.
   PREPARE and TRAIN language only. The brand may never imply it certifies
   anyone — assessment sits with the relevant national body.             */
export const ACADEMY_STAGES = [
  {
    key: "prepare",
    label: "Prepare",
    body: "We look at where you are now and measure it honestly against the standard your guests already expect. No scoring, no certificate: a clear picture of the gap.",
    detail: "Where you are now",
  },
  {
    key: "learn",
    label: "Learn",
    body: "The gaps in order of what guests actually notice first. Your team learns the reasoning behind each standard, not a script to repeat back.",
    detail: "The standard, and why",
  },
  {
    key: "practise",
    label: "Practise",
    body: "Run the work in your own rooms, on your own service, with us watching. The things that go wrong in training are the things that would have gone wrong in front of a guest.",
    detail: "On your own floor",
  },
  {
    key: "lead",
    label: "Lead",
    body: "Your senior people carry it after we leave, so the standard holds when nobody is checking. That is the only version of this that survives.",
    detail: "After we leave",
  },
] as const;

/* --- The route (§21–22) ----------------------------------------------
   Six stations. Both prior builds set the six-step journey here; §21's
   "destination → destination" is the spatial treatment applied to it — each
   step is a station on the line.

   NO LONGER ITS OWN NAV DESTINATION — founder's revision list item 4.iv
   (16 Sept): "the 'how it runs' section should be merged into the 'about
   us'." The nav previously called this "How it runs" and pointed at #route;
   that entry is gone (see NAV above). The section itself, its id (#route)
   and its content are unchanged — only its page position moved, to
   immediately after Story, so that following the "About us" link (#story)
   lands the visitor at Story with this section as the very next thing they
   scroll into, reading as one continuous stretch of the page. See
   app/page.tsx's colour-rhythm comment for the ground consequence. */
export const ROUTE = [
  {
    seq: "01",
    title: "You tell us",
    body: "Dates, how many of you, the sort of thing you want to see. A conversation, not a form.",
  },
  {
    seq: "02",
    title: "We research it",
    body: "Every partner checked, every route driven, every stay seen before it reaches your itinerary.",
  },
  {
    seq: "03",
    title: "We quote it",
    body: "A real itinerary with real inclusions, priced once we know what it actually involves.",
  },
  {
    seq: "04",
    title: "Visa & papers",
    body: "Documentation guided from application through to approval, so the admin never lands on you.",
  },
  {
    seq: "05",
    title: "You travel",
    body: "With a team on the ground the whole way, and someone reachable the whole time.",
  },
  {
    seq: "06",
    title: "Home again",
    body: "And a standing invitation to do it again, somewhere else on the continent.",
  },
] as const;

/* --- How it runs · the 12-state journey (spec §33-§47) ----------------
   Six approved narrative chapters, each given TWO visual states so the
   journey can be cinematic rather than a six-item list. The chapter message
   and the first supporting line of each pair are the approved ROUTE copy;
   the second line of each pair is written to the photograph that carries it.

   IMAGE-01 → IMAGE-12, in the order §33 maps them. Do not rename.          */
export const JOURNEY = [
  {
    ch: 0, msg: "You tell us.",
    body: "Dates, how many of you, the sort of thing you want to see. A conversation, not a form.",
    image: "/assets/IMAGE-01.png",
    alt: "Two travellers at a table with an open paper map and coffee between them.",
  },
  {
    ch: 0, msg: "You tell us.",
    body: "We write it down while you talk, so nothing gets remembered wrong later.",
    image: "/assets/IMAGE-02.png",
    alt: "A hand writing in a notebook while someone across the table talks with their hands.",
  },
  {
    ch: 1, msg: "We research it.",
    body: "Every partner checked, every route driven, every stay seen before it reaches your itinerary.",
    image: "/assets/IMAGE-03.png",
    alt: "A traveller walking through a tall arched gateway into a sunlit courtyard.",
  },
  {
    ch: 1, msg: "We research it.",
    body: "Somebody stands in the room before it ever reaches your itinerary.",
    image: "/assets/IMAGE-04.png",
    alt: "A woman checking a made bed in a quiet hotel room, bag still on her shoulder.",
  },
  {
    ch: 2, msg: "We quote it.",
    body: "A real itinerary with real inclusions, priced once we know what it actually involves.",
    image: "/assets/IMAGE-05.png",
    alt: "A man working at a laptop with a printed map spread open beside it.",
  },
  {
    ch: 2, msg: "We quote it.",
    body: "The route drawn out, the timings tested, the number honest.",
    image: "/assets/IMAGE-06.png",
    alt: "Hands smoothing a folded map flat on a table next to an open notebook.",
  },
  {
    ch: 3, msg: "Visa & papers.",
    body: "Documentation guided from application through to approval, so the admin never lands on you.",
    image: "/assets/IMAGE-07.png",
    alt: "Hands holding an open passport above a document on a table.",
  },
  {
    ch: 3, msg: "Visa & papers.",
    body: "Forms filled, appointments booked, the chasing done on our side.",
    image: "/assets/IMAGE-08.png",
    alt: "A woman sorting through documents and envelopes at a sunlit table.",
  },
  {
    ch: 4, msg: "You travel.",
    body: "With a team on the ground the whole way, and someone reachable the whole time.",
    image: "/assets/IMAGE-09.png",
    alt: "A traveller walking past an airport baggage carousel, pulling a yellow suitcase.",
  },
  {
    ch: 4, msg: "You travel.",
    body: "And then it is simply yours to be in.",
    image: "/assets/IMAGE-10.png",
    alt: "A woman looking out across water toward a city skyline.",
  },
  {
    ch: 5, msg: "Home again.",
    body: "And a standing invitation to do it again, somewhere else on the continent.",
    image: "/assets/IMAGE-11.png",
    alt: "Two travellers walking with luggage toward a doorway in the late afternoon.",
  },
  {
    ch: 5, msg: "Home again.",
    body: "The feeling stays a good deal longer than the trip does.",
    image: "/assets/IMAGE-12.png",
    alt: "A woman standing at a window, looking out over the city at dusk.",
  },
] as const;

/* --- Services (§23–25) -----------------------------------------------
   The five names are prescriptive, taken from §23 on the client's ruling.

   IMAGE NOTE. The files named JOURNAL-01/02/03 depict §25's three named
   Services subjects exactly — "Hotels: quiet hotel room · Transfers:
   vehicle/traveller/luggage moment · Reservations/Dining: prepared
   restaurant table" — and none of them depict the three Journal articles.
   The filenames are carried over from the older V3 manifest; the content is
   the authority's Services set. They are used here on the client's
   instruction to use the images as they are. The IDs are not renamed, per
   §39's rule about not renaming assets when a concept moves.

   §25: "Do not generate four elaborate scenes merely because there are four
   services. Minimal photography is preferred." Guiding takes TOUR-01 — a
   guided walk — because §25 names no fourth subject and inventing one would
   contradict it.

   DINING WAS REMOVED on the client's instruction, 14 Aug. It had shared the
   prepared-table plate with Reservations, so the two read as one service
   split in half; four services with four distinct subjects is cleaner. The
   original five-name list came from the previous authority §23.            */
export const SERVICES = [
  {
    key: "hotels",
    label: "Hotels",
    body: "Vetted stays that match the trip, seen in person before they reach your itinerary.",
    image: "/assets/JOURNAL-01.png",
    alt: "A quiet hotel bedroom in warm daylight, bed made, shutters half open.",
    w: 1586,
    h: 992,
  },
  {
    key: "transfers",
    label: "Transfers",
    body: "Pickups, drop-offs and point-to-point transport, with a local team holding the timing.",
    image: "/assets/JOURNAL-02.png",
    alt: "A driver holding open the rear door of a dark car at an airport kerb, a suitcase beside it.",
    w: 1586,
    h: 992,
  },
  {
    key: "reservations",
    label: "Reservations",
    body: "Tables and experiences secured in advance, so you do not spend the trip waiting.",
    image: "/assets/JOURNAL-03.png",
    alt: "A prepared table set for two in a warm open-sided restaurant.",
    w: 1535,
    h: 1025,
  },
  {
    key: "guiding",
    label: "Guiding",
    body: "Guides briefed on you before you land: what you came for, and what to leave out.",
    image: "/assets/TOUR-01.png",
    alt: "Two people walking a rope-and-plank canopy walkway through rainforest, seen from behind.",
    w: 1402,
    h: 1122,
  },
] as const;

/* --- Partners (strategy review item 15, 16 Sept) ----------------------
   THIS IS THE ENTIRE SET. The strategy review flagged that nothing on the
   page proves any trip has actually happened — no client quote, no
   trips-run or years-operating figure, no named partner, no photo from a
   real past trip. The client was asked for proof and supplied exactly two
   named organisations, on 16 Sept:
     · FCTA Tourism Department (FCTA = Federal Capital Territory
       Administration, Abuja, Nigeria — the government body for Nigeria's
       capital territory)
     · Pan-African Psychology Union
   Nothing else was supplied. No quote, no testimonial, no number, no
   photograph. Do NOT add any of those without the client providing the
   real thing — see the standing constraint at the top of this file.

   The label is deliberately neutral. The client described no legal or
   commercial relationship beyond "we work with these two organisations",
   so the copy says exactly that and nothing stronger — no "trusted by", no
   "accredited by", no "in partnership with". One of the two is a
   government body; overstating that relationship is a real liability, not
   just an overclaim.

   THIRD NAME ADDED, 31 Oct (flyer round). The client first supplied
   "Liaocheng City Ambassador, China", then corrected the title to
   "Overseas Tourism Promotion Ambassador of Liaocheng". A fourth name,
   the European Cultural Centre, was added and then removed the same day
   on the client's instruction; do not restore it without asking. Same
   neutral "We work with" label, same rule: no description of the
   relationship beyond that. */
export const PARTNERS = {
  label: "We work with",
  names: [
    "FCTA Tourism Department",
    "Pan-African Psychology Union",
    "Overseas Tourism Promotion Ambassador of Liaocheng",
  ],
} as const;

/* --- FAQ (founder's revision list item 11, 16 Sept) --------------------
   ITEM 11, verbatim: "Add a frequently asked questions segment." That is
   the entire brief — no questions and no answers were supplied, so sourcing
   is the discipline here, not an afterthought. §12's standing rule ("Do not
   invent business claims or alter approved copy simply to fill a layout")
   applies to every line below: each answer is a restatement of a claim the
   site already makes elsewhere, and the source is cited in a comment next
   to its entry.

   Obvious FAQ questions were deliberately LEFT OUT because no approved
   source states them anywhere on the site — refund windows, a response-time
   SLA, a visa guarantee, a deposit amount, a group-size minimum. Answering
   any of those would mean inventing the exact kind of business claim §12
   forbids. They are logged as needing client input in the task report for
   this item, not answered here with a guess. */
export const FAQ = [
  {
    q: "What actually happens after I get in touch?",
    a: "You tell us the dates, group size and the sort of thing you want to see: a conversation, not a form. From there we check every partner, drive every route and see every stay before it reaches your itinerary, then come back with a real, priced plan.",
    // Source: ROUTE — "You tell us" / "We research it" / "We quote it" (lib/content.ts, ROUTE seq 01-03)
  },
  {
    q: "Do you help with visas and paperwork?",
    a: "Yes. Documentation is guided from application through to approval, so the admin never lands on you.",
    // Source: ROUTE — "Visa & papers" (lib/content.ts, ROUTE seq 04)
  },
  {
    q: "Can I change my dates once something is booked?",
    a: "Yes. Easy date changes, and a cancellation policy written in plain language rather than buried in fine print.",
    // Source: TRUST — "Flexible & clear" (lib/content.ts)
  },
  {
    q: "Are your tours a fixed price, or do I need to ask for a quote?",
    a: "Canopy & Coast, our entry-level tour, is shown from $75.45. Every other tour, plus bespoke trips, group and event plans, and solo services, is quoted once we know exactly what it involves: nothing else on the site carries a set price.",
    // Source: TOURS TOUR-01.fromPrice + the pricing rule in this file's header comment (16 Sept, strategy review item 14)
  },
  {
    q: "Does the Top Nomads Academy certify our staff?",
    a: "No. The Academy prepares and trains your team against the standard your guests already expect; it does not certify anyone. Assessment sits with the relevant national body, not with us.",
    // Source: this file's header ("Academy says PREPARE and TRAIN, never CERTIFY") + ACADEMY_STAGES + Academy.tsx's closing note
  },
  {
    q: "Who do you work with?",
    a: "The FCTA Tourism Department, the Pan-African Psychology Union and the Overseas Tourism Promotion Ambassador of Liaocheng.",
    // Source: PARTNERS (lib/content.ts) — stated exactly as approved, nothing about the nature of the relationship
  },
] as const;

/* --- Journal (§26) ------------------------------------------------------
   RE-ENABLED as the "Blog" nav destination — founder's revision list item 4,
   parts i/v (16 Sept). It was previously kept out of the tree (see the old
   note in app/page.tsx, still there for the history) because its three
   articles all linked to `#journal`, a landing-page-only anchor promising
   per-article content that did not exist. That objection is resolved by
   components/journal/Journal.tsx no longer rendering those as links at all —
   the section itself is now a real, honest nav destination (#blog), but the
   individual "Read" affordances on each card are plain text, not anchors to
   nowhere. The three articles' copy is unchanged. */
export const JOURNAL = [
  {
    id: "JOURNAL-01",
    category: "Lagos",
    kind: "Guide",
    title: "A weekend in Lagos, for people who hate wasting a weekend",
    body: "Two days, planned tightly enough to see the city properly and loosely enough that it still feels like a weekend.",
    image: "/assets/JOURNAL-01.png",
    alt: "A Lagos street seen from a moving car in early evening light.",
  },
  {
    id: "JOURNAL-02",
    category: "Diaspora",
    kind: "Essay",
    title: "Coming home: what to expect on your first trip back",
    body: "The parts nobody warns you about, and the ones that make the whole thing worth arranging in the first place.",
    image: "/assets/JOURNAL-02.png",
    alt: "An arrivals hall, someone being met and embraced.",
  },
  {
    id: "JOURNAL-03",
    category: "Organisers",
    kind: "Checklist",
    title: "Planning a delegate leisure day that people actually enjoy",
    body: "What to lock a month out, what to leave open, and the one thing that quietly decides whether the day works.",
    image: "/assets/JOURNAL-03.png",
    alt: "A small group leaving a conference venue in the morning.",
  },
] as const;

/* --- Contact ---------------------------------------------------------
   Confirmed real by the client, not placeholders. WhatsApp removed as a
   contact channel site-wide, client's direction 25 Aug — the phone number
   below is the one number given, not a WhatsApp deep link. Email switched
   from the topnomadsclub@gmail.com address to the Resend-backed domain
   mailbox, per revision item 12 on the founder's revision list — the
   domain must stay verified in Resend or sends from the API routes below
   will fail.

   PHONE CHANGED, 18 SEPT: the client gave the new number as the local
   format "09124868201". Re-grouped into the same international, spaced
   style the old number already used here (+234, then 3-3-4) rather than
   pasted in verbatim, so the display stays consistent with the rest of the
   site's house style — the digits are exactly what was given, only the
   punctuation changed. This is the ONLY place the number is defined;
   Closing.tsx reads CONTACT.phone for both the visible text and the `tel:`
   link (which strips the spaces itself), so nothing else needed touching. */
export const CONTACT = {
  email: "info@topnomads.club",
  phone: "+234 912 486 8201",
} as const;

/* WHERE FORM SUBMISSIONS ARE ACTUALLY DELIVERED — client, 19 Sept, urgent:
   "All forms should go to topnomadsclub@gmail.com." Kept as its own
   constant rather than changing CONTACT.email itself, because CONTACT.email
   is also the address shown TO VISITORS — the footer/nav mailto links and
   the "that didn't send, email us directly at..." fallback copy. The
   client's request was about where the TEAM receives submissions, not what
   address the public sees; changing CONTACT.email would have swapped the
   outward-facing branded address for a personal Gmail address with no
   request to do that. Every API route's `to:` field reads this instead. */
export const FORMS_RECIPIENT = "topnomadsclub@gmail.com";

/* --- Newsletter opt-in -------------------------------------------------
   Strategy review item 17 / founder's revision list item 4.iii (16 Sept).
   Item 17: "Add a zero-commitment signup. An email or WhatsApp broadcast
   opt-in, separate from the full quote form, for visitors who aren't ready
   to commit yet... Right now it's all-or-nothing." Item 4.iii: "Have a
   pop-up on the landing page that tells you to join our newsletter after
   scrolling on the site for 15-30 seconds." Same feature, two briefs — one
   mechanism, two surfaces: a landing-page-only pop-up
   (components/newsletter/NewsletterPopup.tsx) and a permanent inline copy
   in the Footer (components/footer/Footer.tsx), both posting the one field
   below to app/api/newsletter/route.ts.

   EMAIL ONLY — NO NAME, PHONE OR TOPIC. That is the entire point of
   "zero-commitment": nothing here should read as a shorter enquiry form.

   NO FREQUENCY, NO DISCOUNT, NO BENEFIT PROMISE. The client supplied none
   of those, and the standing "do not invent business claims" rule at the
   top of this file applies here exactly as it does everywhere else — the
   copy says plainly what this is (a way to hear from Top Nomads without
   starting an enquiry) and nothing more. */
export const NEWSLETTER = {
  eyebrow: "Not ready to enquire yet?",
  title: "Hear from us, without starting an enquiry.",
  body: "Leave your email and we'll get in touch from time to time. No form, no commitment.",
  placeholder: "you@email.com",
  cta: "Keep me posted",
  success: "You're on the list. Thank you.",
  error: `That didn't send. Try again, or email us directly at ${CONTACT.email}.`,
  /* Distinct from `error` above on purpose — added 18 Sept alongside the
     validation pass. This form sets `noValidate` (see NewsletterForm.tsx
     for why) and previously had nothing in its place, so an empty or
     malformed address went straight to the server, which would reject it
     and show `error` — the SEND-failed message, worded as if a real attempt
     had been made and failed. Nothing was sent; the address just wasn't one
     yet. */
  invalidEmail: "Enter a real email address first.",
  dismiss: "Not now",
  popupTitle: "Before you go…",
} as const;

/* ==========================================================================
   /apply — "Request an Invitation." Source: TNC_Consultation_Form_v4.html,
   the client's own content/logic spec, 27 Aug. A qualification funnel, not
   a contact form: three steps (Profile → Itinerary → Investment), then a
   budget-gated routing decision — book a consultation, or a soft decline.

   WHATSAPP/TELEGRAM IS SCOPED TO THIS FORM ONLY, CONFIRMED with the client
   27 Aug — it does not reverse the site-wide removal of WhatsApp as a
   contact channel (25 Aug, see CONTACT above); this is a deliberate
   exception for /apply's own decline-path promise, not a quiet regression
   of that decision.

   THE EMOJI ICONS IN THE SOURCE DOC ARE DROPPED. Nothing else on this site
   uses emoji as iconography — Tours, Services, Academy all carry their own
   distinctions in type and layout alone — and introducing them only here
   would read as a different product bolting an unrelated form onto it. */
export type ApplyStepId = "profile" | "itinerary" | "investment";

export const APPLY_STEPS: { id: ApplyStepId; label: string; title: string; desc: string }[] = [
  {
    id: "profile",
    label: "Profile",
    title: "Tell us who you are",
    desc: "We use this to prepare for your consultation and reach you on the right channel.",
  },
  {
    id: "itinerary",
    label: "Itinerary",
    title: "Your curated journey",
    desc: "Help us understand the scope and purpose so we can match you with the right team.",
  },
  {
    id: "investment",
    label: "Investment",
    title: "Your travel investment",
    desc: "This helps us match you with the right service tier. Figures are per person, excluding international flights.",
  },
];

export const APPLY_TRAVELLER_TYPES = [
  {
    value: "Program/Event Organizer",
    label: "Program / Event Organiser",
    hint: "Retreats, cultural events, group experiences",
  },
  {
    value: "Business Tourist",
    label: "Business Traveller",
    hint: "Corporate, MICE, incentive travel",
  },
  {
    value: "Leisure Tourist",
    label: "Leisure Traveller",
    hint: "Safari, culture, diaspora homecoming",
  },
] as const;

/* Founder's revision list, item 5 (15 Sept): "remove the words in brackets and
   just leave the number of travellers". The bracketed descriptors (corporate /
   retreat, MICE / large incentive) are gone; the labels read as plain traveller
   counts, consistent with the rows above them. The `value`s are untouched on
   purpose — they are what the API emails to the team, so renaming them would
   silently change the record, not just the wording the visitor sees. */
export const APPLY_GROUP_SIZES = [
  { value: "1", label: "Solo traveller" },
  { value: "2-4", label: "2–4 travellers" },
  { value: "5-9", label: "5–9 travellers" },
  { value: "10-20", label: "10–20 travellers" },
  { value: "20+", label: "20+ travellers" },
] as const;

export const APPLY_PURPOSES = [
  { value: "Conference/event", label: "Conference / Event" },
  { value: "Business meetings", label: "Business Meetings" },
  { value: "Cultural leisure", label: "Cultural & Leisure" },
  /* Founder's revision list, item 6 (15 Sept): "Change incentives to others".
     It is the catch-all, so it stays last. The `value` is renamed alongside
     the label here — unlike APPLY_GROUP_SIZES above, this value is not a
     stable code but free prose emailed verbatim as "Trip purpose: <value>"
     (app/api/tnc-intake/route.ts), so leaving it as "Incentive trip" would
     have kept sending the team the exact wording just retired. */
  { value: "Others", label: "Others" },
] as const;

export const APPLY_CONCERNS = [
  { value: "Unreliable ground transport", label: "Unreliable ground transport, or being left by a driver" },
  { value: "Accommodation bait-and-switch", label: "Accommodation bait-and-switch: a downgraded hotel" },
  { value: "Safety and security", label: "Safety & security" },
  { value: "Visa bureaucracy", label: "Visa / border bureaucracy" },
  { value: "No local emergency contact", label: "No local emergency contact or backup plan" },
  { value: "Poor infrastructure", label: "Poor infrastructure: electricity, roads" },
] as const;
export const APPLY_CONCERNS_MAX = 3;

export const APPLY_BUDGETS = [
  { value: "< $2k", label: "Under $2,000", minUsd: null, maxUsd: 2000, hint: "Exploratory: access to free resources" },
  { value: "$2k-$5k", tier: "Explorer", label: "$2,000 – $5,000", minUsd: 2000, maxUsd: 5000, hint: "Standard concierge service" },
  { value: "$5k-$10k", tier: "Voyager", label: "$5,000 – $10,000", minUsd: 5000, maxUsd: 10000, hint: "VIP logistics & full audit" },
  { value: "> $10k", tier: "Sovereign", label: "Above $10,000", minUsd: 10000, maxUsd: null, hint: "White-glove, end-to-end management" },
] as const;
/* The routing gate — read by app/api/tnc-intake/route.ts, not just this
   page, so the client and server can never disagree about who qualifies. */
export const APPLY_MIN_QUALIFYING_BUDGET = "< $2k";

export const APPLY_CONCIERGE_LEVELS = [
  { value: "Essential", label: "Essential: non-negotiable" },
  { value: "Highly valued", label: "Highly valued" },
  { value: "Nice to have", label: "Nice to have" },
] as const;

export const APPLY_PREMIUM_SERVICES = [
  { value: "Seamless transfers & vetted chauffeurs", label: "Seamless airport transfers & vetted chauffeurs" },
  { value: "Vetted luxury accommodations", label: "Vetted accommodations with real-time quality checks" },
  { value: "On-ground expert hosts", label: "On-ground expert hosts & private guides" },
  { value: "Crisis management", label: "Crisis management & immediate backup" },
  { value: "End-to-end group planning", label: "End-to-end planning for corporate groups" },
] as const;

/* Founder revision list item 3: dropped the "Multi-country trip" pseudo-entry —
   picking up to APPLY_DESTINATIONS_MAX real countries already covers a
   multi-country trip, so the placeholder just duplicated that.

   WIDENED TO EVERY COUNTRY, 19 SEPT — client: "include all the countries in
   the world, not just the countries in Africa." This was an Africa-only
   list (the 54 African Union member states); it is now one alphabetical
   list of every sovereign country, Africa included, rather than an
   Africa block followed by an unsorted "rest of the world" appended to it —
   a single alphabetical order is what every other country picker a visitor
   has ever used already trains them to expect, and it is what
   DestinationPicker's own search field assumes when a visitor starts
   typing. The 54 African entries keep their exact existing spelling
   ("Côte d'Ivoire", "Cabo Verde", "Eswatini", "Sao Tome and Principe" and so
   on) rather than being retyped — nothing about them changed, they simply
   now sit inside a longer list instead of being the whole list. */
export const APPLY_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola",
  "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus",
  "Belgium", "Belize", "Benin", "Bhutan", "Bolivia",
  "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria",
  "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon",
  "Canada", "Central African Republic", "Chad", "Chile", "China",
  "Colombia", "Comoros", "Congo", "Costa Rica", "Côte d'Ivoire", "Croatia",
  "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia",
  "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia",
  "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala",
  "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel",
  "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya",
  "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia",
  "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali",
  "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico",
  "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco",
  "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands",
  "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea",
  "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine",
  "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines",
  "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino",
  "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia",
  "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia",
  "Solomon Islands", "Somalia", "South Africa", "South Korea",
  "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden",
  "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand",
  "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia",
  "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine",
  "United Arab Emirates", "United Kingdom", "United States", "Uruguay",
  "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe",
] as const;
export const APPLY_DESTINATIONS_MAX = 3;

/* Strategy review item 12 (15 Sept): "Invite-only membership. Not every
   application proceeds to consultation." dropped outright — the strategy
   doc calls this the single most damaging line on the site, and here it sat
   in a trust list beside three genuine service promises where it did no
   persuasive work at all. The compliance line's "high-net-worth travellers"
   clause is also dropped — its real, checkable claim (compliance-first
   logistics for corporate and MICE travel) is kept; the wealth-signalling
   is not replaced with anything, per the same item. No new claim was
   invented to fill either gap; three items instead of four is correct
   (.trustList in ApplyPage.module.css is a plain flex column with a gap,
   not a fixed-count grid, so nothing breaks). */
export const APPLY_TRUST = [
  "Every route audited. Every partner vetted before we recommend them.",
  "A dedicated response team for the duration of your trip.",
  "Compliance-first logistics for corporate and MICE travel.",
] as const;

/* Confirmed live by the client, 27 Aug — not a placeholder. */
export const APPLY_BOOKING_URL = "https://calendly.com/topnomadsclub";
/* Qualified applicants are handed to WhatsApp with their answers pre-filled (founder, 30 Nov 2026). */
export const APPLY_WHATSAPP = "2349124868201";

/* --- dial codes, for the WhatsApp / Telegram field ------------------------
   Not scoped to Africa — a Top Nomads Club applicant is anywhere in the
   world, so this is a real international list, ISO-2 first so the flag can
   be COMPUTED (regional-indicator Unicode) rather than hand-typed per row.

   WIDENED TO EVERY COUNTRY, 18 SEPT — same client direction as
   APPLY_COUNTRIES above ("include all the countries in the world"): this
   list now carries one entry per APPLY_COUNTRIES country (197, same
   spelling), alphabetical by name for the same reason APPLY_COUNTRIES is —
   a visitor's DIAL_CODES search field assumes alphabetical order, same as
   the destinations picker does. Kosovo carries the widely-used "XK"
   user-assigned code (it has no official ISO-3166 code) so its flag still
   computes like every other row. */
export const DIAL_CODES = [
  { iso: "AF", name: "Afghanistan", code: "93" },
  { iso: "AL", name: "Albania", code: "355" },
  { iso: "DZ", name: "Algeria", code: "213" },
  { iso: "AD", name: "Andorra", code: "376" },
  { iso: "AO", name: "Angola", code: "244" },
  { iso: "AG", name: "Antigua and Barbuda", code: "1268" },
  { iso: "AR", name: "Argentina", code: "54" },
  { iso: "AM", name: "Armenia", code: "374" },
  { iso: "AU", name: "Australia", code: "61" },
  { iso: "AT", name: "Austria", code: "43" },
  { iso: "AZ", name: "Azerbaijan", code: "994" },
  { iso: "BS", name: "Bahamas", code: "1242" },
  { iso: "BH", name: "Bahrain", code: "973" },
  { iso: "BD", name: "Bangladesh", code: "880" },
  { iso: "BB", name: "Barbados", code: "1246" },
  { iso: "BY", name: "Belarus", code: "375" },
  { iso: "BE", name: "Belgium", code: "32" },
  { iso: "BZ", name: "Belize", code: "501" },
  { iso: "BJ", name: "Benin", code: "229" },
  { iso: "BT", name: "Bhutan", code: "975" },
  { iso: "BO", name: "Bolivia", code: "591" },
  { iso: "BA", name: "Bosnia and Herzegovina", code: "387" },
  { iso: "BW", name: "Botswana", code: "267" },
  { iso: "BR", name: "Brazil", code: "55" },
  { iso: "BN", name: "Brunei", code: "673" },
  { iso: "BG", name: "Bulgaria", code: "359" },
  { iso: "BF", name: "Burkina Faso", code: "226" },
  { iso: "BI", name: "Burundi", code: "257" },
  { iso: "CV", name: "Cabo Verde", code: "238" },
  { iso: "KH", name: "Cambodia", code: "855" },
  { iso: "CM", name: "Cameroon", code: "237" },
  { iso: "CA", name: "Canada", code: "1" },
  { iso: "CF", name: "Central African Republic", code: "236" },
  { iso: "TD", name: "Chad", code: "235" },
  { iso: "CL", name: "Chile", code: "56" },
  { iso: "CN", name: "China", code: "86" },
  { iso: "CO", name: "Colombia", code: "57" },
  { iso: "KM", name: "Comoros", code: "269" },
  { iso: "CG", name: "Congo", code: "242" },
  { iso: "CR", name: "Costa Rica", code: "506" },
  { iso: "CI", name: "Côte d'Ivoire", code: "225" },
  { iso: "HR", name: "Croatia", code: "385" },
  { iso: "CU", name: "Cuba", code: "53" },
  { iso: "CY", name: "Cyprus", code: "357" },
  { iso: "CZ", name: "Czechia", code: "420" },
  { iso: "CD", name: "Democratic Republic of the Congo", code: "243" },
  { iso: "DK", name: "Denmark", code: "45" },
  { iso: "DJ", name: "Djibouti", code: "253" },
  { iso: "DM", name: "Dominica", code: "1767" },
  { iso: "DO", name: "Dominican Republic", code: "1809" },
  { iso: "EC", name: "Ecuador", code: "593" },
  { iso: "EG", name: "Egypt", code: "20" },
  { iso: "SV", name: "El Salvador", code: "503" },
  { iso: "GQ", name: "Equatorial Guinea", code: "240" },
  { iso: "ER", name: "Eritrea", code: "291" },
  { iso: "EE", name: "Estonia", code: "372" },
  { iso: "SZ", name: "Eswatini", code: "268" },
  { iso: "ET", name: "Ethiopia", code: "251" },
  { iso: "FJ", name: "Fiji", code: "679" },
  { iso: "FI", name: "Finland", code: "358" },
  { iso: "FR", name: "France", code: "33" },
  { iso: "GA", name: "Gabon", code: "241" },
  { iso: "GM", name: "Gambia", code: "220" },
  { iso: "GE", name: "Georgia", code: "995" },
  { iso: "DE", name: "Germany", code: "49" },
  { iso: "GH", name: "Ghana", code: "233" },
  { iso: "GR", name: "Greece", code: "30" },
  { iso: "GD", name: "Grenada", code: "1473" },
  { iso: "GT", name: "Guatemala", code: "502" },
  { iso: "GN", name: "Guinea", code: "224" },
  { iso: "GW", name: "Guinea-Bissau", code: "245" },
  { iso: "GY", name: "Guyana", code: "592" },
  { iso: "HT", name: "Haiti", code: "509" },
  { iso: "HN", name: "Honduras", code: "504" },
  { iso: "HU", name: "Hungary", code: "36" },
  { iso: "IS", name: "Iceland", code: "354" },
  { iso: "IN", name: "India", code: "91" },
  { iso: "ID", name: "Indonesia", code: "62" },
  { iso: "IR", name: "Iran", code: "98" },
  { iso: "IQ", name: "Iraq", code: "964" },
  { iso: "IE", name: "Ireland", code: "353" },
  { iso: "IL", name: "Israel", code: "972" },
  { iso: "IT", name: "Italy", code: "39" },
  { iso: "JM", name: "Jamaica", code: "1876" },
  { iso: "JP", name: "Japan", code: "81" },
  { iso: "JO", name: "Jordan", code: "962" },
  { iso: "KZ", name: "Kazakhstan", code: "7" },
  { iso: "KE", name: "Kenya", code: "254" },
  { iso: "KI", name: "Kiribati", code: "686" },
  { iso: "XK", name: "Kosovo", code: "383" },
  { iso: "KW", name: "Kuwait", code: "965" },
  { iso: "KG", name: "Kyrgyzstan", code: "996" },
  { iso: "LA", name: "Laos", code: "856" },
  { iso: "LV", name: "Latvia", code: "371" },
  { iso: "LB", name: "Lebanon", code: "961" },
  { iso: "LS", name: "Lesotho", code: "266" },
  { iso: "LR", name: "Liberia", code: "231" },
  { iso: "LY", name: "Libya", code: "218" },
  { iso: "LI", name: "Liechtenstein", code: "423" },
  { iso: "LT", name: "Lithuania", code: "370" },
  { iso: "LU", name: "Luxembourg", code: "352" },
  { iso: "MG", name: "Madagascar", code: "261" },
  { iso: "MW", name: "Malawi", code: "265" },
  { iso: "MY", name: "Malaysia", code: "60" },
  { iso: "MV", name: "Maldives", code: "960" },
  { iso: "ML", name: "Mali", code: "223" },
  { iso: "MT", name: "Malta", code: "356" },
  { iso: "MH", name: "Marshall Islands", code: "692" },
  { iso: "MR", name: "Mauritania", code: "222" },
  { iso: "MU", name: "Mauritius", code: "230" },
  { iso: "MX", name: "Mexico", code: "52" },
  { iso: "FM", name: "Micronesia", code: "691" },
  { iso: "MD", name: "Moldova", code: "373" },
  { iso: "MC", name: "Monaco", code: "377" },
  { iso: "MN", name: "Mongolia", code: "976" },
  { iso: "ME", name: "Montenegro", code: "382" },
  { iso: "MA", name: "Morocco", code: "212" },
  { iso: "MZ", name: "Mozambique", code: "258" },
  { iso: "MM", name: "Myanmar", code: "95" },
  { iso: "NA", name: "Namibia", code: "264" },
  { iso: "NR", name: "Nauru", code: "674" },
  { iso: "NP", name: "Nepal", code: "977" },
  { iso: "NL", name: "Netherlands", code: "31" },
  { iso: "NZ", name: "New Zealand", code: "64" },
  { iso: "NI", name: "Nicaragua", code: "505" },
  { iso: "NE", name: "Niger", code: "227" },
  { iso: "NG", name: "Nigeria", code: "234" },
  { iso: "KP", name: "North Korea", code: "850" },
  { iso: "MK", name: "North Macedonia", code: "389" },
  { iso: "NO", name: "Norway", code: "47" },
  { iso: "OM", name: "Oman", code: "968" },
  { iso: "PK", name: "Pakistan", code: "92" },
  { iso: "PW", name: "Palau", code: "680" },
  { iso: "PS", name: "Palestine", code: "970" },
  { iso: "PA", name: "Panama", code: "507" },
  { iso: "PG", name: "Papua New Guinea", code: "675" },
  { iso: "PY", name: "Paraguay", code: "595" },
  { iso: "PE", name: "Peru", code: "51" },
  { iso: "PH", name: "Philippines", code: "63" },
  { iso: "PL", name: "Poland", code: "48" },
  { iso: "PT", name: "Portugal", code: "351" },
  { iso: "QA", name: "Qatar", code: "974" },
  { iso: "RO", name: "Romania", code: "40" },
  { iso: "RU", name: "Russia", code: "7" },
  { iso: "RW", name: "Rwanda", code: "250" },
  { iso: "KN", name: "Saint Kitts and Nevis", code: "1869" },
  { iso: "LC", name: "Saint Lucia", code: "1758" },
  { iso: "VC", name: "Saint Vincent and the Grenadines", code: "1784" },
  { iso: "WS", name: "Samoa", code: "685" },
  { iso: "SM", name: "San Marino", code: "378" },
  { iso: "ST", name: "Sao Tome and Principe", code: "239" },
  { iso: "SA", name: "Saudi Arabia", code: "966" },
  { iso: "SN", name: "Senegal", code: "221" },
  { iso: "RS", name: "Serbia", code: "381" },
  { iso: "SC", name: "Seychelles", code: "248" },
  { iso: "SL", name: "Sierra Leone", code: "232" },
  { iso: "SG", name: "Singapore", code: "65" },
  { iso: "SK", name: "Slovakia", code: "421" },
  { iso: "SI", name: "Slovenia", code: "386" },
  { iso: "SB", name: "Solomon Islands", code: "677" },
  { iso: "SO", name: "Somalia", code: "252" },
  { iso: "ZA", name: "South Africa", code: "27" },
  { iso: "KR", name: "South Korea", code: "82" },
  { iso: "SS", name: "South Sudan", code: "211" },
  { iso: "ES", name: "Spain", code: "34" },
  { iso: "LK", name: "Sri Lanka", code: "94" },
  { iso: "SD", name: "Sudan", code: "249" },
  { iso: "SR", name: "Suriname", code: "597" },
  { iso: "SE", name: "Sweden", code: "46" },
  { iso: "CH", name: "Switzerland", code: "41" },
  { iso: "SY", name: "Syria", code: "963" },
  { iso: "TW", name: "Taiwan", code: "886" },
  { iso: "TJ", name: "Tajikistan", code: "992" },
  { iso: "TZ", name: "Tanzania", code: "255" },
  { iso: "TH", name: "Thailand", code: "66" },
  { iso: "TL", name: "Timor-Leste", code: "670" },
  { iso: "TG", name: "Togo", code: "228" },
  { iso: "TO", name: "Tonga", code: "676" },
  { iso: "TT", name: "Trinidad and Tobago", code: "1868" },
  { iso: "TN", name: "Tunisia", code: "216" },
  { iso: "TR", name: "Turkey", code: "90" },
  { iso: "TM", name: "Turkmenistan", code: "993" },
  { iso: "TV", name: "Tuvalu", code: "688" },
  { iso: "UG", name: "Uganda", code: "256" },
  { iso: "UA", name: "Ukraine", code: "380" },
  { iso: "AE", name: "United Arab Emirates", code: "971" },
  { iso: "GB", name: "United Kingdom", code: "44" },
  { iso: "US", name: "United States", code: "1" },
  { iso: "UY", name: "Uruguay", code: "598" },
  { iso: "UZ", name: "Uzbekistan", code: "998" },
  { iso: "VU", name: "Vanuatu", code: "678" },
  { iso: "VA", name: "Vatican City", code: "379" },
  { iso: "VE", name: "Venezuela", code: "58" },
  { iso: "VN", name: "Vietnam", code: "84" },
  { iso: "YE", name: "Yemen", code: "967" },
  { iso: "ZM", name: "Zambia", code: "260" },
  { iso: "ZW", name: "Zimbabwe", code: "263" },
] as const;
/* Nigeria first — the client's own market, and the entry most applicants
   will actually want. */
export const DEFAULT_DIAL_ISO = "NG";

/* --- Social ------------------------------------------------------------
   Confirmed real by the client, 24 Aug. `key` selects the hand-drawn glyph
   in Footer.tsx — see that file for why these are not a stock icon set.   */
export const SOCIALS = [
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/topnomadsclub/?hl=en",
  },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/share/1DVVZpCFpr/?mibextid=wwXIfr",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/topnomadsclub",
  },
  {
    key: "youtube",
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCmrIweg7jXTPG8lwX44tr-A",
  },
] as const;

/* --- Enquiry ------------------------------------------------------------
   ONE FORM, ON ITS OWN PAGE. Every CTA on the page used to be its own dead
   end — a mailto, a WhatsApp deep link, or a smooth-scroll to a section that
   only ever showed one form shape. First built as a modal (25 Aug); the
   client's next note was direct — a form this substantial has no business
   popping up over the page it interrupts, and every button opening what
   reads as "the same form" undersold that the fields genuinely do differ.
   Now `/enquire` is a real page (see app/enquire/, components/enquiry/
   EnquiryPage.tsx), carrying the site's normal nav and footer, and each
   button routes there with its own topic (and sometimes a starting value,
   like which tour) in the URL — so the destination is pre-set AND
   bookmarkable, not a blank form the visitor has to configure themselves.

   The topic dropdown is still how the fields change — the visitor can
   switch it on the page itself if the button they clicked wasn't quite
   right. ENQUIRY_INTRO gives each topic its own heading and framing so the
   page reads as built for what was clicked, not as one generic form with a
   selector at the top. Every option below is drawn from copy already
   approved elsewhere on the page (TOURS, GROUPS, SERVICES), not invented
   for the form. */
export type EnquiryTopic = "trip" | "academy" | "service" | "general";

/* "A trip" is deliberately absent. It used to route to /apply, but strategy
   review item 11 (15 Sept) repointed every "Plan Your Trip"/"Plan my trip"
   CTA at this same "general" form instead (see Nav.tsx, TourAtlas.tsx) —
   no live call site opens `topic: "trip"` any more. EnquiryPage still folds
   any stale ?topic=trip URL into "general", for links out in the wild from
   before that change.

   ============================================================================
   THIS IS THE SELECTABLE SUBSET, NOT THE FULL SET OF TOPICS. Read this before
   touching either this array or EnquiryTopic above.

   Founder's revision list, item 7 (15 Sept): "Remove Academy readiness and
   something else" — from the dropdown. "academy" and "general" are removed
   HERE ONLY. They are still real, live topics: EnquiryTopic keeps both,
   ENQUIRY_FIELDS and ENQUIRY_INTRO still carry full entries for both, and
   both are still reached directly —
     · components/academy/Academy.tsx opens `topic: "academy"`
     · components/closing/Closing.tsx and components/footer/Footer.tsx open
       `topic: "general"`
     · item 9 on the same revision list made "general" the dedicated
       "Send an Enquiry" form, reached the same way.
   Do NOT delete the academy/general entries from EnquiryTopic, ENQUIRY_FIELDS
   or ENQUIRY_INTRO to "finish the job" — that would break every CTA above and
   pre-empt item 9. The founder's instruction is that a visitor can no longer
   PICK these two from the dropdown; it says nothing about the pages ceasing
   to exist. The two are handled differently there, for a reason worth knowing
   before you edit either: "academy" still shares the page with the visible
   dropdown, so EnquiryPage renders a correct-but-unpickable option for it —
   otherwise the <select> would sit blank and stop announcing what the form is
   for. "general" renders no dropdown at all, because item 9 made it a
   dedicated form rather than one setting of a shared one.
   ============================================================================ */
/* ONE ENTRY NOW. Client, 16 Sept: "change 'a solo service' to 'services' and
   merge the 'group/events' form together with the 'solo service' form. Group
   size would fall under which service."

   "group" is gone as a separate topic: a group enquiry and a solo-service
   enquiry were asking the same two questions in a different order, and
   splitting them made a visitor classify themselves before the form would
   help them. One "Services" topic now asks WHICH service and then HOW MANY
   PEOPLE, which is the same information without the upfront choice. Stale
   `?topic=group` URLs and the Groups section's own CTA both resolve here,
   see components/enquiry/EnquiryPage.tsx. */
export const ENQUIRY_TOPICS: { value: EnquiryTopic; label: string }[] = [
  { value: "service", label: "Services" },
];

/* `required` — added 18 Sept, client: "on every form enforce validation."
   Every topic-specific field here used to render with no `required`
   attribute at all, and app/api/enquiry/route.ts never checked them either
   — a visitor could submit the Services form having never chosen a service,
   and the server would happily accept and forward a blank line. Both the
   client render (EnquiryPage.tsx) and the server check
   (app/api/enquiry/route.ts) now read this ONE flag, so the two can never
   drift into checking different things.

   DATES IS THE DELIBERATE EXCEPTION — left `undefined` (optional) on every
   topic that carries it. DateRangeField's own design already keeps a
   "flexible" way out for a visitor who has not picked days yet (see that
   file); making the field required would fight a decision already made. */
export type EnquiryField =
  | { key: string; label: string; type: "text"; placeholder?: string; required?: boolean }
  | { key: string; label: string; type: "select"; options: readonly string[]; required?: boolean }
  | { key: string; label: string; type: "daterange"; required?: boolean };

const TRIP_OPTIONS = [...TOURS.map((t) => t.title), "Not sure yet"] as const;
const SERVICE_OPTIONS = SERVICES.map((s) => s.label) as readonly string[];
/* A real calendar range, not a free-text guess at a date — client's
   request, 26 Aug. Still keeps a "flexible" way out (see
   DateRangeField.tsx) for the visitor who genuinely has not picked days
   yet, which free text used to carry on its own via the placeholder. */
const DATES_FIELD = {
  key: "dates",
  label: "Dates",
  type: "daterange",
} as const;

export const ENQUIRY_FIELDS: Record<EnquiryTopic, readonly EnquiryField[]> = {
  trip: [
    { key: "tour", label: "Which trip", type: "select", options: TRIP_OPTIONS },
    DATES_FIELD,
    {
      key: "travellers",
      label: "Travellers",
      type: "select",
      options: ["1", "2", "3-4", "5+"],
    },
  ],
  /* `group` was a topic of its own until 16 Sept. Its two remaining fields
     (group size, dates) are now part of `service` below, which is what the
     client meant by "group size would fall under which service". Nothing was
     dropped in the merge: the Occasion select had already gone (founder's
     revision list item 8, 15 Sept). */
  academy: [
    { key: "business", label: "Business name", type: "text", required: true },
    { key: "role", label: "Your role", type: "text", required: true },
  ],
  /* THE MERGED TOPIC. Order matters and is the client's own: which service
     first, then how many people ("group size would fall under which
     service"), then when. A solo traveller and a twenty-person delegation
     now fill in the same form and simply answer the size question
     differently.

     The size bands are the client's, verbatim, 16 Sept: 1 person / 2-5 / 6-15
     / 20+. They are NOT the old group bands (2-5, 6-10, 11-20, 20+) with a
     solo option bolted on: the middle of the range was deliberately widened,
     and "1 person" now exists because this form is no longer group-only.
     Note 16-19 falls between the last two bands as the client wrote them;
     flagged rather than silently "corrected", since inventing a band they
     did not ask for would change what their team receives. */
  service: [
    { key: "service", label: "Which service", type: "select", options: SERVICE_OPTIONS, required: true },
    {
      key: "size",
      label: "How many people",
      type: "select",
      options: ["1 person", "2-5 persons", "6-15 persons", "20+ persons"],
      required: true,
    },
    DATES_FIELD,
  ],
  general: [],
};

/* THE FULL TOPIC LABEL SET — 18 Sept, "on every form enforce validation."
   Replaces two things that used to drift independently: EnquiryPage.tsx's
   own `UNLISTED_TOPIC_LABELS` (covering only "academy", because "general"
   didn't need a dropdown option) and app/api/enquiry/route.ts's `TOPIC_LABEL`,
   which was built from `ENQUIRY_TOPICS` — the SELECTABLE subset, not the
   full topic set. That was a real bug, not just a naming risk: once
   `ENQUIRY_TOPICS` was trimmed to one entry ("service") on 16 Sept, the
   server started rejecting every Academy and every "general" submission
   with "Missing required fields", even with a perfectly valid name and
   email, because its label lookup returned nothing for either topic. The
   Academy CTA and the Closing/Footer "Send an Enquiry" CTA had been quietly
   unable to reach the team since. One map, read by both the label fallback
   and the server, so the two can't disagree about which topics are real. */
export const ENQUIRY_TOPIC_LABELS: Record<EnquiryTopic, string> = {
  trip: "A trip",
  academy: "Academy readiness training",
  service: "Services",
  general: "General enquiry",
};

/* Shared everywhere an email needs checking — both API routes and every
   client-side form — so "what counts as a valid email" can never quietly
   differ between where a visitor is stopped and where the server would
   have stopped them anyway. Added 18 Sept alongside the validation pass;
   each form previously carried its own copy of this same pattern. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* The per-topic framing that makes /enquire read as five destinations
   sharing one mechanism, not one form with a dropdown bolted on top. */
export const ENQUIRY_INTRO: Record<EnquiryTopic, { title: string; body: string }> = {
  trip: {
    title: "Tell us about the trip.",
    body: "Which route, roughly when, how many of you: we go and find out what it actually involves, and come back with something real.",
  },
  /* `group`'s framing is folded into `service` below, 16 Sept. Both halves of
     it survive there: the services themselves, and the group/event occasions
     the old copy listed. */
  academy: {
    title: "Tell us where you're starting from.",
    body: "We look at where you are now and measure it honestly against the standard your guests already expect. We train and prepare; industry assessment sits with the relevant national body, not with us.",
  },
  service: {
    title: "Tell us what you need.",
    body: "Hotels, transfers, reservations, guiding: vetted, seen in person, and secured before it reaches your itinerary. For one traveller or a whole delegation, conference leisure days, family reunions, team offsites and milestone trips included.",
  },
  general: {
    title: "Tell us what you're planning.",
    body: "Every trip is quoted, not picked off a shelf. Tell us roughly what you have in mind and we will come back with something real.",
  },
};

/* ==========================================================================
   /start — client brief, 16 Sept: "traveltech concierge service targeting
   people in the diaspora looking for authentic travel experiences... Plan
   my trip / register now... hero with pain point + 3 benefits + social
   proof section + FAQ + CTA. No filler." A second, deliberately separate
   door into the business for paid traffic — self-serve tone, NOT the
   invite-only/gated framing APPLY_TRUST and EditorialStatement carry
   elsewhere on the site (that framing is a considered choice for the
   homepage's qualification funnel; it would work against a page whose only
   job is to get a cold visitor into the one-step enquiry form).

   Every line below is sourced, not authored fresh — see each field's own
   comment. Nothing here states a price, a stat, a count or a testimonial;
   the standing "no fabricated proof" / "no invented claims" rules at the
   top of this file apply exactly as they do everywhere else. */
export const START = {
  hero: {
    /* DEMO — PAS (Problem/Agitation/Solution) rewrite, requested by the
       client as a lead-conversion draft to preview only; NOT yet approved
       copy, and left uncommitted for that reason. No new claim or number is
       introduced: the agitation line quotes the exact real client account
       already approved and live in ApplyPage.tsx's insight paragraph
       ("Most international travel is business-related" section) —
       "Day one, the car broke down, abandoned to find our own
       transportation while the paid tour left us stranded." The solution
       clause reuses APPLY_TRUST's own wording ("A dedicated response team
       for the duration of your trip") and Story.tsx BLOCKS[2]'s close
       ("we come back with something real and priced honestly") verbatim,
       same as the previous version of this headline/subheadline did. */
    headline: "Most trips fall apart on day one. We make sure yours doesn't.",
    subheadline:
      "A client once told us what day one can look like elsewhere: “the car broke down, abandoned to find our own transportation while the paid tour left us stranded.” We vet every partner, drive every route and check every stay before it reaches your itinerary, with a dedicated response team reachable for the duration of your trip. Tell us what you have in mind, and we come back with something real, priced honestly.",
    cta: "Plan your trip", // client brief, 16 Sept; relabelled from "Plan my trip" 16 Sept so every vetted-form CTA reads identically
  },

  /* Three of TRUST's four points, client brief 16 Sept: "3 benefits."
     "Flexible & clear" (date changes, cancellation policy) is the one
     dropped. It answers a LATER-funnel worry, from someone who has already
     committed and is now wondering what happens if plans move; it does
     nothing for a cold visitor's first-glance decision to trust an unknown
     concierge service with a trip home. The other three all speak directly
     to that first-glance decision: trust in a place they may not know well
     any more (Vetted & local), the fear of being stranded once they've
     travelled (Responsive), and the exact pain point above, logistics
     (Done for you). "Flexible & clear" is still real and still on the
     site (TRUST, and FAQ's "Can I change my dates" answer) — just not
     re-stated here. Wording is tightened for a landing-page register; no
     claim TRUST does not already make is added. */
  benefits: [
    {
      title: "Vetted & local",
      body: "Trusted partners and a team on the ground everywhere we operate.",
      // Source: TRUST[0] (lib/content.ts)
    },
    {
      title: "Responsive",
      body: "Fast replies before you travel, and someone reachable while you're there.",
      // Source: TRUST[2] (lib/content.ts)
    },
    {
      title: "Done for you",
      body: "Research, bookings and quality control handled on our side, not yours.",
      // Source: TRUST[3] (lib/content.ts)
    },
  ] as const,

  /* SOCIAL PROOF. The only real proof that exists — see PARTNERS above for
     the full record of what was and was not supplied. This page reuses
     PARTNERS directly (components/partners/Partners.tsx) rather than
     duplicating its copy here; no new proof language is introduced. */

  /* FAQ. Client brief only says "FAQ" — no new questions were written for
     this page; these are FAQ entries (see FAQ above), shown as a subset.
     DROPPED: "Does the Top Nomads Academy certify our staff?" — this page
     targets diaspora leisure travellers, not tourism businesses, so an
     Academy/B2B question is off-topic filler on a page whose brief is "no
     filler." DROPPED: "Who do you work with?" — its answer is just the two
     PARTNERS names, which the Social Proof section on this same page
     already shows; repeating it as a Q&A a few hundred pixels away is
     redundant, not new information. The remaining four are the ones a
     diaspora traveller weighing a ~$2,000 concierge trip actually asks:
     what happens next, visas, date flexibility, and pricing. */
  faqQuestions: [
    "What actually happens after I get in touch?",
    "Do you help with visas and paperwork?",
    "Can I change my dates once something is booked?",
    "Are your tours a fixed price, or do I need to ask for a quote?",
  ] as const,

  finalCta: {
    /* Verbatim from Closing.tsx / ENQUIRY_INTRO.general — the page's own
       approved closing line, reused rather than a new one written to fill
       this section. */
    title: "Tell us what you're planning.",
    body: "Every trip is quoted, not picked off a shelf. Tell us roughly what you have in mind and we will come back with something real.",
    cta: "Plan your trip", // same label as the offer CTA, repeated not varied
  },

  /* Calendly — confirmed live by the client, 27 Aug (see APPLY_BOOKING_URL
     above). Framing text kept to the one real, already-approved detail
     ApplyPage.tsx's own result screen states about the same booking link
     ("Complimentary · 30 minutes"), restated without the mid-dot per this
     file's no-em-dash-family punctuation rule. No new claim about the call
     is invented here.

     TRIMMED, 18 SEPT — client: "the calendar view is broken, just make it a
     button that links to Calendly." components/closing/Calendly.tsx no
     longer embeds Calendly's inline widget at all (see that file for the
     full account of why); `title` is now the button's own label rather than
     a heading over an iframe, and `note` is the short reassurance caption
     under it. `body` and `fallback` existed only to frame or rescue the
     embed and have no role left — dropped rather than kept unused. */
  calendly: {
    title: "Or book a call directly.",
    note: "Complimentary, 30 minutes.",
  },
} as const;
