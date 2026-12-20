"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { CulturalLoop } from "./CulturalLoop";
import s from "./EditorialStatement.module.css";

/* THE CLOSING BEAT — client, 16 Sept, second instruction of that day: move
   the compliance copy from the opening of the scene to its close, as a
   block of text under a related header. It was the first thing to rise
   once the ground changed — ahead of the dance and the idea beside it —
   and that position never suited the content: two lines about invite-only
   membership and applications not proceeding read as fine print, not as
   the cinematic pull quote §16 asks for, and putting fine print as the
   loudest statement on the page directly under the hero was backwards.
   Moved here, it is a quiet footnote that lands once the pitch (the dance,
   the idea) has already been made.

   THE TRANSITION IN IS A PLAIN SCROLL-LINKED FADE AND RISE, NOT A
   TYPEWRITER — client, 18 Sept, having seen the character-by-character
   version: "has terrible transition in, not literal typing animation...
   just a modern transition in." That first version used a JS clock
   (per-character opacity staggered on a fixed timer, a blinking cursor) to
   avoid the geometry problems a scroll-scrubbed typewriter has with normal
   word-wrap — solving a problem this simpler version no longer has, since
   a fade-and-rise never needs a character to occupy zero width or a cursor
   to track a moving edge. So the whole clock — the sentence-by-sentence
   timers, the per-character spans, the cursor — is gone, and the header and
   body now animate exactly the way `.aside` and `.cite` already do
   elsewhere in this file: `--q`-driven opacity and translateY, staggered by
   a fraction of a second between header and body so one settles before the
   next begins. See `.finalHeader`/`.finalBody` in the CSS.

   THE HEADER IS BEAT, PROMOTED, NOT INVENTED. It already sat directly under
   the old quote as the second beat turning the statement toward the footage
   ("Nobody books this. Somebody arranges it.") — already-approved copy,
   already thematically tied to this content. See BEAT below.

   TWO SENTENCES, NOT THREE — client, 18 Sept: "Remove 'Not every
   application proceeds to consultation'." Nothing replaces it. */
const SENTENCES = [
  "Compliance-first logistics for corporate, MICE and seasoned travellers.",
  "Invite-only membership.",
];

/* ==========================================================================
   THE PULL QUOTE + THE DANCE — §16, §17, §42.

   §16 asks for a cinematic pause and §17 for a human interruption, and they
   are written as one continuous sequence: the page goes quiet, the ground
   changes, the quote resolves, the footage enters, the scene holds, and then
   it hands off. So this is one scene, not a quote section followed by a
   video section — and the video opens out of the quote's own centre rather
   than appearing beside it.

   Like Story, the whole choreography is derived in CSS from one scalar. The
   phase map lives in EditorialStatement.module.css; this file writes --q and
   otherwise stays out of the way.
   ========================================================================== */

/* Not a citation in the attribution sense — the second beat that turns the
   claim toward the footage, promoted to the closing block's header (see the
   note above). The dance is the case in point: it is not a thing anyone can
   book.

   It replaces "Why there are no prices on this page", which explained a
   pricing policy directly above a masquerade and read as a caption for it.
   The no-prices point is not restated elsewhere; Story already carries it
   ("not a marketplace, and not a booking engine"). */
const BEAT = "Nobody books this. Somebody arranges it.";

export function EditorialStatement() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (q) => {
    scene.current?.style.setProperty("--q", String(q));
  });

  /* WRITE IT ONCE ON MOUNT TOO, not only on change. `useMotionValueEvent`
     fires on CHANGE — if a reader arrives with the section already at its
     final progress (a restored scroll position, an in-page anchor, a
     hot reload), no change ever occurs and the section is left sitting at
     its opening state: ground unfilled, image at zero opacity. Seeding from
     the current value closes that whole class of failure. */
  useEffect(() => {
    scene.current?.style.setProperty("--q", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  /* WHEN TO FETCH THE FOOTAGE (§44).
     This observer watches the TRACK, which is never clipped. It cannot live
     inside the plate: §17 needs the plate fully closed until it opens, and a
     closed clip-path has zero intersection area, so an observer in there
     would never fire and the video would never load — silently, with a
     correct-looking DOM. That failure is already on this project's record;
     this is the shape that avoids it.

     One viewport of warning, so playback has started by the time the crop
     opens rather than beginning with a stall. */
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      className={s.track}
      ref={track}
      id="statement"
      aria-labelledby="statement-h"
    >
      <div className={s.scene} ref={scene}>
        {/* The ground rises over the cream rather than cross-fading into it. */}
        <div className={s.field} aria-hidden="true" />

        {/* §17 — no card, no frame, no play affordance. The plate is a crop
            that opens; CulturalLoop decides whether that crop contains the
            footage or its poster still.

            The figure spans the scene and carries nothing visual: the crop
            and the growth live on .plate, the caption sits outside it. A
            figcaption has to be a child of its own figure, and the caption
            must not inherit the plate's scale — this is the arrangement that
            satisfies both. */}
        <figure className={s.figure}>
          <div className={s.plate}>
            <CulturalLoop near={near} />
          </div>
        </figure>

        {/* §21 — arrives once the footage has grown and cleared space beside
            it, THEN holds with the footage, THEN both retreat together to
            make room for the closing beat below. */}
        <aside className={s.aside}>
          <p className={`display ${s.asideTitle}`}>Unforgettable experiences.</p>
          <p className={s.asideBody}>
            The part of a trip nobody can plan for you. We arrange it anyway, and
            then we get out of the way.
          </p>
        </aside>

        {/* THE CLOSING BEAT — see the header comment above for why this
            replaced the opening quote, and why the entrance is a plain
            fade/rise rather than the typewriter it used to be. Header
            (BEAT, already-approved copy), then the compliance copy as an
            ordinary paragraph beneath it — one sentence per line simply
            because that is how the copy already reads, not a mask or a
            stagger. */}
        <div className={s.final}>
          <p id="statement-h" className={`display ${s.finalHeader}`}>
            {BEAT}
          </p>
          <p className={s.finalBody}>
            {SENTENCES.map((sentence, i) => (
              <span key={sentence} className={s.sentence}>
                {sentence}
                {i < SENTENCES.length - 1 && <br />}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
