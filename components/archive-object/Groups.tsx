"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { GROUPS } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./Groups.module.css";

/* ==========================================================================
   GROUPS — §23-§25. A colour environment, not a box.

   §24's entrance is an ordered scene change:
     1  the ground expands into the viewport
     2  the photograph enters from outside the visible composition
     3  it settles
     4  the copy resolves somewhere else entirely
     5  the CTA arrives last

   Driven by --g, which runs 0→1 as the section ARRIVES rather than while it
   is held — this section deliberately does not pin. Story, the pull quote
   and Tours all take the viewport hostage; a fourth would make the page feel
   like it has one gear. Here the scene assembles as it comes to you and then
   simply stays, which is also why §40's "do not animate everything" is
   satisfied: once built, nothing in this section moves again.

   The phase map lives in Groups.module.css.
   ========================================================================== */

export function Groups() {
  const section = useRef<HTMLElement>(null);
  const { open } = useEnquiry();

  /* 0 when the section's top reaches the bottom of the viewport, 1 by the
     time it is a fifth of the way up — the entrance is spent on arrival, not
     on a scrub the reader has to keep feeding. */
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "start 20%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (g) => {
    section.current?.style.setProperty("--g", String(g));
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure. */
  useEffect(() => {
    section.current?.style.setProperty("--g", String(scrollYProgress.get()));
  }, [scrollYProgress]);


  return (
    <section
      className={s.section}
      ref={section}
      id="groups"
      aria-labelledby="groups-h"
    >
      {/* step 1 — the ground */}
      <div className={s.field} aria-hidden="true" />

      {/* steps 2-3 — the photograph, running off the right and bottom edges
          so it reads as an object continuing past the frame rather than as a
          rectangle sitting inside one. §25: no text overlay on it. */}
      <figure className={s.plate}>
        <Image
          src={GROUPS.image}
          alt={GROUPS.alt}
          width={GROUPS.w}
          height={GROUPS.h}
          sizes="(max-width: 900px) 100vw, 58vw"
          quality={80}
        />
      </figure>

      {/* steps 4-5 — copy directly on the colour, nothing behind it */}
      <div className={s.copy}>
        <h2 id="groups-h" className={`display ${s.title}`}>
          {GROUPS.title}
        </h2>
        <p className={s.body}>{GROUPS.body}</p>
        <span className={s.ctaWrap}>
          <MagneticButton
            as="button"
            className={s.cta}
            onClick={() => open({ topic: "service" })}
          >
            {GROUPS.cta}
          </MagneticButton>
        </span>
      </div>
    </section>
  );
}
