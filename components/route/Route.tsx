"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { JOURNEY } from "@/lib/content";
import s from "./Route.module.css";

/* ==========================================================================
   HOW IT RUNS — REBUILT, 18 SEPT, client: "observe godaylight.com... second
   section (after hero) and mimic the motion, interaction and layout."

   THIS REPLACES THE PREVIOUS SYSTEM ENTIRELY, not just its surface. What
   stood here before was an 850vh pinned track with twelve photographs
   orbiting a fixed central anchor, driven by a scroll-scrubbed --j value —
   itself originally built as a "Daylight-style scroll sequence" per its own
   header comment, but modelled on an EARLIER version of that site. The live
   site today is something calmer: a plain, flowing grid on a cream ground
   with fine rule lines, each row a photograph beside a kicker, a bold
   headline and a line of body copy, fading gently into place as it reaches
   the viewport. No pin, no orbiting plates, no scroll-scrubbed custom
   property — the motion is a single IntersectionObserver per row toggling
   an opacity/translateY pair, the same mechanism Partners.tsx already uses
   for its own "arrives once, quietly" reveal (see that file's own header
   for the precedent this borrows instead of inventing a new one).

   SIX ROWS, NOT TWELVE STATES. JOURNEY still holds twelve entries because
   each chapter is told through two photographs and two lines of body copy —
   that pairing is kept, but instead of each half getting its own orbiting
   plate, THE TWO IMAGES SHARE ONE FRAME per row. That is the client's own
   suggestion ("you can have two polar opposite images in one frame"): rather
   than invent new photography for a diptych, each chapter's own two
   already-approved images (the two states that used to alternate around the
   anchor) sit side by side in one bordered tile — "you tell us" over coffee
   and a map, and someone writing it down, are already two different
   moments of the same beat, not one photograph repeated.

   THE KICKER IS A STEP NUMBER, NOT A CATEGORY WORD. Daylight's rows carry a
   one-word label (SAVE, PROTECT, CONTROL) naming what that row is ABOUT —
   this site has no equivalent short category name for each chapter that
   isn't already the headline itself, and inventing one risks reading as a
   claim ("efficient", "guaranteed") this file's own header forbids
   fabricating. "STEP 01" through "STEP 06" is structural, not a claim: it
   states the row's position in an ordered sequence, which is true by
   construction.

   BODY COPY IS THE FIRST OF THE CHAPTER'S TWO LINES, not both — Daylight's
   own rows carry one short line under the headline, not two stacked
   paragraphs, and this keeps the row's text block from out-growing its
   image tile at the same visual weight the reference has. Nothing is lost:
   the chapter's second line already exists elsewhere as this same content's
   FAQ answer (see lib/content.ts FAQ, "What actually happens after I get in
   touch?").

   The five other rows keep the ORIGINAL LEFT/RIGHT CHOICE Daylight itself
   uses across every row observed: photograph on the left, kicker/headline/
   body on the right, never alternating. Consistency across rows is the
   reference's own choice, not a compromise made here. */

const CHAPTERS = Array.from({ length: JOURNEY.length / 2 }, (_, c) => {
  const a = JOURNEY[c * 2];
  const b = JOURNEY[c * 2 + 1];
  return { step: c + 1, msg: a.msg, body: a.body, images: [a, b] as const };
});

function RouteRow({ step, msg, body, images }: (typeof CHAPTERS)[number]) {
  const row = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = row.current;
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
    <article className={s.row} ref={row} data-shown={shown || undefined}>
      <div className={s.frame}>
        {images.map((im) => (
          <div className={s.half} key={im.image}>
            <img
              {...getImageProps({
                src: im.image,
                alt: im.alt,
                width: 1536,
                height: 1024,
                sizes: "(max-width: 900px) 46vw, 23vw",
                quality: 78,
              }).props}
              alt={im.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>

      <div className={s.copy}>
        <p className={`kicker ${s.step}`}>{`Step 0${step}`}</p>
        <h3 className={`display ${s.msg}`}>{msg}</h3>
        <p className={s.body}>{body}</p>
      </div>
    </article>
  );
}

export function Route() {
  return (
    <section className={s.section} id="route" aria-label="How it runs">
      {/* The sequence is a repeated visual pattern to a sighted reader; a
          screen reader hears the whole narrative once, plainly, exactly as
          the previous system's own accessible summary did. */}
      <h2 className="sr-only">
        How it runs: you tell us, we research it, we quote it, visa and papers,
        you travel, home again.
      </h2>

      {CHAPTERS.map((ch) => (
        <RouteRow key={ch.step} {...ch} />
      ))}
    </section>
  );
}
