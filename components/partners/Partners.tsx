"use client";

import { useEffect, useRef, useState } from "react";
import { PARTNERS } from "@/lib/content";
import s from "./Partners.module.css";

/* ==========================================================================
   PARTNERS — strategy review item 15 (16 Sept), REPOSITIONED client brief
   16 Sept, merge of / and /start.

   "Add real trust signals before the enquiry section... Nothing on the page
   currently proves any of this has happened before." The client was asked
   for proof and supplied exactly two names — see the comment above PARTNERS
   in lib/content.ts for the full record of what was and was not supplied.

   THIS IS TWO NAMES, NOT A FEATURE. No card, no logo art (there is none —
   public/brand holds only Top Nomads' own marks), no counter, no quote. Set
   as type, at reading size, and out again — the opposite of building a
   section around the fact that there are only two of them.

   MOVED FROM LATE-PAGE (sharing Services' gold, before Closing) TO EARLY
   SOCIAL PROOF (position 4, right after Benefits, before the pull quote).
   The merge brief asks for a flow that "converts, engages and shows
   metrics" — proof belongs near the top of that funnel, backing up the
   OFFER and BENEFITS the visitor just read, not held until just before the
   final CTA. This was also /start's own placement for the same component
   (see the retired components/start/StartPage.tsx), reused rather than
   re-decided.

   GROUND: cream, not gold. Gold was only ever correct because Services sat
   immediately before this section (§2A.7 — share an existing ground, never
   invent one); Services is now several sections later in the page, so
   sharing its gold here would mean inventing a disconnected gold field with
   nothing else in it, which is the exact thing §2A.7 forbids. Cream is what
   Offer and Benefits, immediately above this section, already established —
   see app/page.tsx's colour-rhythm comment for the full account. Ink
   measures 17.77 on cream (app/globals.css), comfortably clear of the 8.51
   this file used to cite for ink-on-gold.

   MOTION: a plain reveal-on-scroll, the same mechanism Route.tsx uses for
   its reduced-motion/mobile fallback (IntersectionObserver + a CSS opacity/
   transform pair on --ease-ui) — not a new curve, and not scroll-scrubbed,
   because two names arriving quietly once is all this needs. */
export function Partners() {
  const section = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={s.section} ref={section} aria-label="Our partners">
      <div className={s.inner} data-shown={shown || undefined}>
        <p className={s.label}>{PARTNERS.label}</p>
        <ul className={s.names}>
          {PARTNERS.names.map((name) => (
            <li key={name} className={s.name}>
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
