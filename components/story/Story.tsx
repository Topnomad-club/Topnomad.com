"use client";

import { useEffect, Fragment, useRef } from "react";
import Image from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { TRUST } from "@/lib/content";
import s from "./Story.module.css";

/* ==========================================================================
   STORY — §9-§15.

   §9 is the strongest correction in the brief: this section holds too much
   information to present as an article, so it is not built as one. It is a
   scroll-controlled reading experience on a pinned stage, and the visitor
   moves THROUGH the thought rather than reading down it.

   This component's whole job at runtime is to write one number. Everything
   the reader sees — which block is present, how far the colour has travelled
   into it, where the photograph sits and how much of it is uncovered — is
   derived from `--p` in Story.module.css. See that file's header for why the
   maths lives there rather than here.

   THE PIN IS NATIVE STICKY, NOT A LIBRARY PIN. This build has already
   measured what happens when GSAP's ScrollTrigger pin and CSS sticky are
   applied to the same element: the pin ran to -2880px instead of holding.
   Sticky holds the stage; framer only reads progress. They never both own
   position.
   ========================================================================== */

const HEAD = "We started by solving this for our own circle.";

/* The four anchor words (Who / Why / What / Now) were removed on the
   client's instruction, 14 Aug. The gold writing path is what carries the
   progression through this section; the words were a second, quieter system
   saying the same thing, and the reading is cleaner without them. */

/* The four states of §12. Each carries its own window in the section's
   scroll progress: when it arrives, when its colour begins travelling, and
   when it gives way. The last block never leaves — the story ends on its
   conclusion rather than dissolving into the next section.

   EVERY BLOCK IS FULLY GONE BEFORE THE NEXT ARRIVES. `exit` is set exactly
   one ramp-length (0.045) before the following block's `enter`. The first
   version let the two envelopes overlap, and because the blocks are stacked
   in the same space the result was two half-opacity paragraphs printed
   through each other — unreadable at the exact moment §12 wants the reader
   to feel one thought giving way to the next. The plate keeps travelling
   through the handoff, so the stage is never empty during the gap. */
const BLOCKS = [
  {
    enter: 0.0,
    reveal: 0.015,
    exit: 0.205,
    text: "Friends in the diaspora who wanted to come home without spending the first three days of the trip on logistics. Event organisers who needed one free afternoon to feel like part of the plan rather than an afterthought. Regional travellers who knew exactly where they wanted to go and had no interest in assembling it themselves.",
    /* MOBILE-ONLY, SHORTER. Not a different claim — the same three groups,
       the same order, with the connective throat-clearing cut. On desktop
       this section is one paragraph at a time, full-viewport, scroll-paced;
       on mobile all four blocks sit in ordinary document flow with nothing
       to slow the reader down between them, so the client's read — "a long
       stream of information, not pleasant" — was correct for THIS width
       even though the full text is right on desktop. Client, 24 Aug. */
    mobileText:
      "Friends visiting from abroad. Organisers with one free afternoon to fill. Travellers who knew where they wanted to go, not how to arrange it.",
  },
  {
    enter: 0.25,
    reveal: 0.265,
    exit: 0.455,
    text: "What they all needed was the same thing, and none of them wanted to say it out loud: somebody reliable on the other end. Somebody who had already driven the route, seen the room, met the guide, and would pick up the phone if the plan moved.",
    mobileText:
      "What they all wanted, quietly: somebody reliable on the other end, who had driven the route, seen the room, met the guide.",
  },
  {
    enter: 0.5,
    reveal: 0.515,
    exit: 0.705,
    text: "So that is what we built. Not a marketplace, and not a booking engine: there is nothing here to add to a basket. You tell us what you have in mind, we go and find out what it actually involves, and we come back with something real and priced honestly.",
    mobileText:
      "So that is what we built. Not a marketplace, nothing here to add to a basket. You tell us what you have in mind, and we come back with something real.",
  },
  {
    enter: 0.75,
    reveal: 0.765,
    exit: 9,
    text: "We work in two directions now. We plan and run experiences for travellers. And we prepare tourism businesses to meet the standards their own guests already expect. Both are the same promise, pointed at different people.",
    mobileText:
      "We work two ways: planning trips for travellers, and preparing tourism businesses to meet the standards their guests already expect.",
  },
];

/* §14 — the four trust points, which used to be a labelled note stack, now
   surface one at a time as the block they belong to becomes active, and
   leave with it. Approved copy, different behaviour. */
const FRAGMENTS = [
  { enter: 0.08, exit: 0.20 },
  { enter: 0.33, exit: 0.45 },
  { enter: 0.58, exit: 0.70 },
  { enter: 0.83, exit: 9 },
];

/* Splitting into words is what lets the colour travel across a line that
   wraps. A block-level wipe would sweep every line at once, which reads as a
   panel switching on rather than as a sentence coming alive. Each word gets
   its start position in the block's sweep; the CSS turns that into its own
   hard-stop wipe. */
/* §15 — THE GOLD WRITING PATH.
   Each word carries its own delay, spread across the block, so the gold
   front travels through the paragraph and the ink follows behind it. Because
   words lay out left-to-right and wrap, that reads as the text being written
   a line at a time, which is what §15 describes — without needing to measure
   where the browser happened to break the lines.

   This is TIME-based, not scroll-scrubbed. §15 gives real milliseconds
   (first line 80-600ms, second 650-1150ms, third 1200-1700ms), and a
   scrubbed version writes at whatever speed the reader's wheel happens to
   move — fast scrollers never saw the effect at all. It now runs once, at
   its own pace, when the state becomes active. */
const WRITE_SPAN = 1250; /* ms across the whole block; ~1.7s including the tail */

function words(text: string) {
  const parts = text.split(" ");
  const last = Math.max(parts.length - 1, 1);
  /* 0.68, not 1: the last word must still have room to FINISH. Its ink front
     trails the ochre front by 0.11 and takes 0.16 to cross the word, so a
     word starting later than 1 - 0.27 can never resolve — the reveal would
     stop with the tail of every block stranded in ochre, which is exactly
     what §11 says must not happen ("sentence becomes fully alive"). It also
     left the reduced-motion resting state permanently half-set. */
  return parts.map((w, i) => ({ w, d: Math.round((i / last) * WRITE_SPAN) }));
}

function renderWords(text: string) {
  const parts = text.split(" ");
  return words(text).map(({ w, d }, j) => (
    <Fragment key={j}>
      <span className={s.word} style={{ "--d": `${d}ms` } as React.CSSProperties}>
        {w}
      </span>
      {j < parts.length - 1 ? " " : ""}
    </Fragment>
  ));
}

const MOBILE = "(max-width: 900px), (prefers-reduced-motion: reduce)";

export function Story() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const blockEls = useRef<(HTMLParagraphElement | null)[]>([]);
  const plate = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    stage.current?.style.setProperty("--p", String(p));

    /* §15's write runs ONCE per block, when that block is reached, and then
       holds. Setting the attribute imperatively keeps it off React's render
       path — this fires on every scroll frame. */
    blockEls.current.forEach((el, i) => {
      if (el && p >= BLOCKS[i].reveal) el.dataset.on = "true";
    });


    /* Below 900px the stage is not pinned, so a single shared progress means
       nothing — each paragraph has to answer to its own position instead.
       §15: "each paragraph gets its own visual state". This branch changes
       VALUES only; the markup is identical at every width, so there is
       nothing for hydration to disagree about. */
    if (!window.matchMedia(MOBILE).matches) return;

    const h = window.innerHeight;
    for (const el of blockEls.current) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      /* fully set by the time it reaches the middle of the screen */
      const own = (h * 0.86 - r.top) / (h * 0.42);
      el.style.setProperty("--mr", String(Math.min(Math.max(own, 0), 1)));
    }

    if (plate.current) {
      const r = plate.current.getBoundingClientRect();
      const own = (h * 0.95 - r.top) / (h * 0.55);
      plate.current.style.setProperty("--mo", String(Math.min(Math.max(own, 0), 1)));
    }
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure. */
  useEffect(() => {
    stage.current?.style.setProperty("--p", String(scrollYProgress.get()));
  }, [scrollYProgress]);


  return (
    <section className={s.track} ref={track} id="story" aria-labelledby="story-h">
      <div className={s.stage} ref={stage}>
        <div className={s.reading}>
          <h2 id="story-h" className={`display ${s.head}`}>
            {HEAD}
          </h2>

          <div className={s.blocks}>
            {BLOCKS.map((b, i) => (
              <p
                key={b.enter}
                ref={(el) => {
                  blockEls.current[i] = el;
                }}
                className={s.block}
                style={
                  {
                    "--enter": b.enter,
                    "--exit": b.exit,
                    "--reveal": b.reveal,
                  } as React.CSSProperties
                }
              >
                {/* Two renderings of the same block, always both in the DOM
                    and toggled by CSS only — never a JS viewport check —
                    exactly the pattern the hydration-mismatch note in this
                    file's own header warns about. `.full` is the desktop
                    paragraph; `.short` is the mobile-only condensed version.
                    Each runs through the same word-by-word gold reveal. */}
                <span className={s.full}>{renderWords(b.text)}</span>
                <span className={s.short}>{renderWords(b.mobileText)}</span>
              </p>
            ))}
          </div>
        </div>

        {/* §13 — the plate travels and uncrops. It is not beside the copy. */}
        <div className={s.plate} ref={plate}>
          <Image
            src="/assets/STORY-01.png"
            alt="Two hands holding an open folded road map, with an airport apron and a parked aircraft soft-focused behind."
            width={1122}
            height={1402}
            sizes="(max-width: 900px) 92vw, 36vw"
            quality={80}
          />
        </div>

        {TRUST.map((t, i) => (
          <aside
            key={t.title}
            className={`${s.fragment} ${s[`f${i}`]}`}
            style={
              {
                "--enter": FRAGMENTS[i].enter,
                "--exit": FRAGMENTS[i].exit,
              } as React.CSSProperties
            }
          >
            <b>{t.title}</b>
            <span>{t.body}</span>
          </aside>
        ))}
      </div>
    </section>
  );
}
