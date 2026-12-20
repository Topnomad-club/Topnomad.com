"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { SERVICES } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./Services.module.css";

/* ==========================================================================
   SERVICES — §31-§34. An interactive catalogue, not an index.

   HOVER STICKS. §34 splits this into "hover previews, click selects", and
   that is how it was first built — two pieces of state, with the preview
   falling back to the locked choice when the pointer left. The client asked
   for hover to stay on whatever it last touched, so there is now one piece
   of state and pointer-enter commits to it.

   That still satisfies the part of §34 that matters: "the active state
   persists until another service is selected." What it gives up is the
   preview/commit distinction. Client instruction, 14 Aug.

   §33: the images are stacked layers that all transition together, so the
   outgoing one leaves at the same moment the incoming one arrives. Each
   enters from its own edge (§32: the transitions must not feel mechanically
   identical).

   Four services since Dining was removed (client, 14 Aug): it had shared the
   prepared-table plate with Reservations, so the two read as one service
   split in half. Each of the four now has a subject of its own.
   ========================================================================== */

/* Which edge each service's photograph is hidden behind before it wipes in.
   Four services, four different edges — §32 asks that the transitions not
   feel mechanically identical, and with Dining removed each one now has an
   edge of its own. */
const HIDDEN = [
  "inset(0 0 0 100%)", /* Hotels       — from the right */
  "inset(100% 0 0 0)", /* Transfers    — up from the bottom */
  "inset(0 100% 0 0)", /* Reservations — from the left */
  "inset(0 0 100% 0)", /* Guiding      — down from the top */
];

/* §31: "service names occupy different spatial positions". Irregular by
   design — no two share a left edge. */
const INDENT = [
  "0px",
  "clamp(16px,3vw,52px)",
  "clamp(5px,1vw,16px)",
  "clamp(24px,4.4vw,74px)",
];

export function Services() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { open } = useEnquiry();

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "start 25%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    section.current?.style.setProperty("--s", String(v));
  });

  /* Seeded on mount as well as on change — see Academy.tsx. */
  useEffect(() => {
    section.current?.style.setProperty("--s", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  const service = SERVICES[active];

  return (
    <section
      className={s.section}
      ref={section}
      id="services"
      aria-labelledby="services-h"
    >
      <div className={s.field} aria-hidden="true" />

      <figure className={s.plate}>
        {SERVICES.map((sv, i) => (
          <div
            key={sv.key}
            className={s.shot}
            data-on={i === active}
            style={{ "--hidden": HIDDEN[i] } as React.CSSProperties}
            /* only the visible photograph is exposed to assistive tech */
            aria-hidden={i !== active}
          >
            <Image
              src={sv.image}
              alt={sv.alt}
              width={sv.w}
              height={sv.h}
              sizes="(max-width: 900px) 100vw, 48vw"
              quality={80}
            />
          </div>
        ))}
      </figure>

      <div className={s.copy}>
        <h2 id="services-h" className={`display ${s.title}`}>
          Or just the one thing, handled properly.
        </h2>

        <ul className={s.names} role="tablist" aria-label="Services">
          {SERVICES.map((sv, i) => (
            <li key={sv.key}>
              <button
                role="tab"
                id={`service-tab-${sv.key}`}
                aria-selected={i === active}
                aria-controls="service-panel"
                tabIndex={i === active ? 0 : -1}
                className={`display ${s.name}`}
                data-on={i === active}
                style={{ "--x": INDENT[i] } as React.CSSProperties}
                /* Hover commits — there is no separate preview state. Pointer,
                   keyboard and touch all reach the same setter, so the three
                   input methods cannot drift apart. */
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                {sv.label}
              </button>
            </li>
          ))}
        </ul>

        <p
          className={s.body}
          id="service-panel"
          role="tabpanel"
          aria-labelledby={`service-tab-${service.key}`}
        >
          {service.body}
        </p>

        <span className={s.ctaWrap}>
          <MagneticButton
            as="button"
            className={s.cta}
            onClick={() => open({ topic: "service", prefill: { service: service.label } })}
          >
            Request {service.label.toLowerCase()}
          </MagneticButton>
        </span>
      </div>
    </section>
  );
}
