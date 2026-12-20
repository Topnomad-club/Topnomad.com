"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import s from "./Hero.module.css";

/* ==========================================================================
   HERO → STORY, THE CURVED TAKEOVER — §11.

   "The Story surface must physically rise over the bottom of the hero
   photograph… Cream surface appears from the bottom. Large curved top edge
   rises. Curve progressively covers hero image. Hero content leaves. Story
   owns the viewport." Perceived 900-1600ms, and §11 calls it one of the
   signature page transitions.

   HOW IT WORKS. The hero becomes sticky inside a taller track, so it holds
   the viewport while the reader scrolls; the cream sheet follows in normal
   flow with a negative margin that lands its top edge at the bottom of the
   first screen. Scrolling then carries the sheet up ACROSS the pinned
   photograph — the surface genuinely rises over the hero rather than the
   hero scrolling away beneath a static curve.

   `--k` is that takeover's progress, 0 → 1. The CSS uses it for three
   things: the arc at the top of the sheet flattens as it takes over, the
   hero's own content leaves, and the navigation leaves with it.

   Native sticky, not a library pin — this build has already measured a
   ScrollTrigger pin fighting CSS sticky and running to -2880px. One owner
   of position.
   ========================================================================== */

export function HeroTakeover({
  hero,
  children,
}: {
  hero: ReactNode;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  /* 0 while the hero holds the screen, 1 once the sheet has taken it. */
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  const write = (k: number) => {
    track.current?.style.setProperty("--k", String(k));
    sheet.current?.style.setProperty("--k", String(k));
  };

  useMotionValueEvent(scrollYProgress, "change", write);

  /* Seeded on mount as well as on change — a reader arriving with a restored
     scroll position never fires a change event, and would be left with the
     hero at its opening state. */
  useEffect(() => {
    write(scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollYProgress]);

  return (
    <>
      <div className={s.heroTrack} ref={track}>
        {hero}
      </div>
      <div className={s.sheet} ref={sheet}>
        {children}
      </div>
    </>
  );
}
