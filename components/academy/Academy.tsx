"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { ACADEMY_STAGES } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./Academy.module.css";

/* ==========================================================================
   ACADEMY — §26-§27. A sequence the reader moves through, not a panel.

   §27's state transition, in order:
     1  the active statement exits
     2  the image crop changes
     3  the new statement enters
     4  the supporting copy follows
     5  the active stage shifts position and emphasis

   Steps 1 and 3 are why the statement uses AnimatePresence in `wait` mode:
   the outgoing block has to be GONE before the incoming one arrives, which
   is what makes it read as a state changing rather than two blocks
   cross-fading. Step 2 runs at the same time on the image, so the picture is
   already reframing while the words are away.

   ONE PHOTOGRAPH, FOUR FRAMES. §27: "use subtle image crops or additional
   approved imagery rather than creating a UI-heavy component." ACADEMY-01
   holds a room, a pair conferring, a set of hands on the desk and the person
   who carries it afterwards — so each stage frames the part of the picture
   its own sentence is about.

   Semantics are a real tablist: arrow keys move between stages, Home/End
   jump to the ends, and only the selected stage is in the tab order. §26
   forbids the section LOOKING like a stepper; it does not ask for the
   keyboard contract to be thrown away.
   ========================================================================== */

/* Each stage's frame, as a transform on the oversized image inside its clip.
   Tuned against the photograph, not guessed from the labels. */
const FRAME = [
  { iz: 1.06, ix: "4%", iy: "1%" }, /* Prepare  — the room, and where you are in it */
  { iz: 1.34, ix: "-13%", iy: "3%" }, /* Learn    — the pair going through it together */
  { iz: 1.62, ix: "-5%", iy: "-13%" }, /* Practise — the hands, on the desk, doing it */
  { iz: 1.4, ix: "-19%", iy: "0%" }, /* Lead     — the one who holds it afterwards */
];

export function Academy() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { open } = useEnquiry();

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "start 25%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (a) => {
    section.current?.style.setProperty("--a", String(a));
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure. */
  useEffect(() => {
    section.current?.style.setProperty("--a", String(scrollYProgress.get()));
  }, [scrollYProgress]);


  const onKey = (e: React.KeyboardEvent) => {
    const last = ACADEMY_STAGES.length - 1;
    const map: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    section.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus();
  };

  const stage = ACADEMY_STAGES[active];
  const frame = FRAME[active];

  return (
    <section
      className={s.section}
      ref={section}
      id="academy"
      aria-labelledby="academy-h"
    >
      <div className={s.field} aria-hidden="true" />

      <figure className={s.plate}>
        <Image
          src="/assets/ACADEMY-01.png"
          alt="Three hospitality staff at a reception desk, going over the day's service together before opening."
          width={1448}
          height={1086}
          sizes="(max-width: 900px) 100vw, 50vw"
          quality={80}
          style={
            {
              "--iz": frame.iz,
              "--ix": frame.ix,
              "--iy": frame.iy,
            } as React.CSSProperties
          }
        />
      </figure>

      <div className={s.copy}>
        {/* THE AUDIENCE PIVOT. Every other section on this page speaks to a
            traveller; this one speaks to an operator, and "Raise your
            standard." on its own reads as addressed to whoever is looking.
            The original build carried a "For tourism businesses" kicker,
            which §1 bans — but §1's reason is "if the user already
            understands what they are looking at, remove the label", and here
            they do not. So the information comes back as a SENTENCE rather
            than a label: it changes who is being spoken to, which is content,
            not decoration. */}
        <p className={s.pivot}>If you are the one hosting, this part is for you.</p>
        <h2 id="academy-h" className={`display ${s.title}`}>
          Raise your standard.
        </h2>
        <p className={s.lede}>
          Readiness training that prepares tourism operators to meet the standards
          their guests already expect.
        </p>

        <div
          className={s.stages}
          role="tablist"
          aria-label="Academy stages"
          onKeyDown={onKey}
        >
          {ACADEMY_STAGES.map((st, i) => (
            <button
              key={st.key}
              role="tab"
              id={`academy-tab-${st.key}`}
              aria-selected={i === active}
              aria-controls="academy-panel"
              tabIndex={i === active ? 0 : -1}
              className={s.stage}
              style={{ "--step": i } as React.CSSProperties}
              onClick={() => setActive(i)}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div
          className={s.panel}
          id="academy-panel"
          role="tabpanel"
          aria-labelledby={`academy-tab-${stage.key}`}
        >
          {/* `wait` is the whole point: §27 has the old statement leave
              before the new one arrives. `initial={false}` keeps the first
              paint static, so the server and the client agree. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.34 } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            >
              <p className={s.detail}>{stage.detail}</p>
              <p className={s.statement}>{stage.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <span className={s.ctaWrap}>
          <MagneticButton
            as="button"
            className={s.cta}
            onClick={() => open({ topic: "academy" })}
          >
            Register interest
          </MagneticButton>
        </span>

        <p className={s.note}>
          We train and prepare. Industry assessment sits with the relevant national
          body, not with us.
        </p>
      </div>
    </section>
  );
}
