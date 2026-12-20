"use client";

import { useEffect, useRef } from "react";
import { START } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { track } from "@/components/analytics/Analytics";
import s from "./Offer.module.css";

/* ==========================================================================
   THE OFFER — client brief, 16 Sept: "merge of / and /start... bring the
   best site flow that converts, engages and shows metrics." /start's hero
   carried a headline, a subheadline and one primary CTA in front of a cold,
   paid-traffic visitor with nothing above it — that page's entire fold WAS
   this copy (see the old components/start/StartHero.tsx, and START.hero in
   lib/content.ts, for where it came from).

   The merged homepage's hero (components/hero/Hero.tsx) is video and the
   brand mark only, carrying no text at all — client decision, settled, not
   revisited here. So the fold still has to lead somewhere: this section is
   that landing, the first thing below the hero's curved takeover, carrying
   START.hero's headline/subheadline/CTA verbatim. Nothing here is authored
   fresh.

   THE CTA OPENS /apply, THE THREE-PART VETTED FORM. It briefly did not: on
   arriving from /start this button kept StartHero's one-step enquiry form
   while Nav and the four tour cards carried the SAME label and opened the
   gated funnel. The client settled it on 16 Sept — "all 'plan your trip'
   should be the 3-part vetted form" — so one label now means one
   destination, everywhere on the site. See the matching note in Nav.tsx.

   THIS IS THE PAGE'S <h1>. HeroText.tsx used to render the page's only
   heading-1 and is now unmounted (see components/hero/Hero.tsx and
   HeroText.tsx) — its role moves here rather than leaving the document
   without one.

   GROUND: cream — the same field HeroTakeover's `.sheet` already rises to
   (components/hero/HeroTakeover.tsx). This is the first content inside that
   sheet, so no new ground is invented for it (§2A.7).

   GA4 — offer_viewed fires once, the first time this section enters the
   viewport; cta_click fires on the button with location: "offer". See
   components/analytics/Analytics.tsx for the full three-event account and
   what each drop-off point reveals. */
export function Offer() {
  const section = useRef<HTMLElement>(null);
  const { navigate } = usePageTransition();

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          track("offer_viewed");
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* GOES TO /apply, THE THREE-PART VETTED FORM — client, 16 Sept: "all 'plan
     your trip' should be the 3-part vetted form."

     This resolves a collision the merge created. When this section came off
     /start it opened the one-step enquiry form, while the four tour cards
     carried the identical label and opened /apply. Same words, two entirely
     different experiences on one page. Every "Plan your trip" on the site now
     means the same thing.

     The enquiry form is not orphaned by this: Closing's "Send an Enquiry" and
     the Footer still open it, and it remains the destination for group,
     services and Academy topics. */
  const handleCta = () => {
    track("cta_click", { location: "offer" });
    navigate("/apply");
  };

  return (
    <section className={s.section} ref={section} aria-labelledby="offer-h">
      <div className={s.inner}>
        <h1 id="offer-h" className={`display ${s.title}`}>
          {START.hero.headline}
        </h1>
        <p className={s.sub}>{START.hero.subheadline}</p>
        <button type="button" className={s.cta} onClick={handleCta}>
          {START.hero.cta}
        </button>
      </div>
    </section>
  );
}
