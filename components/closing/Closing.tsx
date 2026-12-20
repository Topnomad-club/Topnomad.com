"use client";

import { useEffect, useRef } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { CONTACT, START } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { track } from "@/components/analytics/Analytics";
import { Calendly } from "./Calendly";
import s from "./Closing.module.css";

/* ==========================================================================
   THE CLOSING — §36. "The closing should feel like the end of a visual
   journey." Strong colour environment, large statement, CTA, minimal
   supporting content — no card, no excessive rules, no tiny metadata.

   The ground rises over Services' gold rather than meeting it at a hard
   edge; Journal used to separate the two and no longer does. Everything
   else resolves in order beneath it and then stops. §40: once the page has
   arrived somewhere, nothing here keeps moving.

   The CTA goes through MagneticButton so it carries the same
   rest → hover → press → release anatomy as every other control on the page
   (§37), rather than a hand-rolled tap handler. Only the hero's primary CTA
   is magnetic (§38); this lifts and presses like the rest.

   WHATSAPP REMOVED SITE-WIDE (25 Aug) and "Send an Enquiry" no longer
   mailtos directly — every CTA on the page now opens the one enquiry sheet
   instead. This section keeps the ability to reach the team directly
   underneath it (email, phone), because those stay real contact details
   even once the form is the primary path.

   CALENDLY — RETIMED FROM ITS OWN SECTION INTO THIS ROW, 18 SEPT: "the
   calendar view is broken, just make it a button that links to Calendly."
   It used to render below the primary CTA as a whole embedded-widget block
   (see components/closing/Calendly.tsx for the full account of what that
   was and why it's gone); it is now a second, outlined button sitting in
   `.acts` beside "Send an Enquiry" — same row, same size, same MagneticButton
   anatomy, distinguished only by fill vs. outline, which is what lets a
   visitor read the pair as one decision ("fill a form, or book a call
   directly") without either option competing with the other for the whole
   width of the section. `.calendlyNote` underneath is the one piece of
   reassurance copy that survived the old block, doing the same job right
   under the button that it used to do three lines above a widget.

   GA4 — this section's CTA fires cta_click with location: "closing" (see
   components/analytics/Analytics.tsx for the full three-event account).
   The button's own label stays "Send an Enquiry", approved copy per
   founder's revision list item 9 — the event exists to compare THIS
   placement of the enquiry-opening action against the OFFER section's
   "Plan my trip" (components/offer/Offer.tsx), not to relabel the button. */

export function Closing() {
  const section = useRef<HTMLElement>(null);
  const { open } = useEnquiry();

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "start 30%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (c) => {
    section.current?.style.setProperty("--c", String(c));
  });

  /* Seeded on mount as well as on change — see Academy.tsx for the failure
     this closes. It matters most here: this is the last section on the page,
     so it is the one a restored scroll position is most likely to land in. */
  useEffect(() => {
    section.current?.style.setProperty("--c", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  return (
    <section
      className={s.section}
      ref={section}
      id="enquire"
      aria-labelledby="closing-h"
    >
      <div className={s.field} aria-hidden="true" />

      <div className={s.inner}>
        <h2 id="closing-h" className={`display ${s.title}`}>
          Tell us what you&rsquo;re planning.
        </h2>

        <p className={s.body}>
          Every trip is quoted, not picked off a shelf. Tell us roughly what you have
          in mind and we will come back with something real.
        </p>

        <div className={s.acts}>
          <MagneticButton
            as="button"
            className={s.fill}
            onClick={() => {
              track("cta_click", { location: "closing" });
              open({ topic: "general" });
            }}
          >
            Send an Enquiry
          </MagneticButton>

          <Calendly />
        </div>

        <p className={s.calendlyNote}>{START.calendly.note}</p>

        {/* Reachable, at reading size, as part of the composition. Not a
            ruled strip of 10px metadata at the foot of the page. */}
        <p className={s.reach}>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a>
        </p>

        <p className={s.sign}>Top Nomads: curated travel across continents.</p>
      </div>
    </section>
  );
}
