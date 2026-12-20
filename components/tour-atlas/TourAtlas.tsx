"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { useScroll, useMotionValueEvent } from "framer-motion";
import { TOURS } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { MagneticButton } from "@/components/ui/MagneticButton";
import s from "./TourAtlas.module.css";

/* ==========================================================================
   TOURS — REDESIGNED, 19 Sept. A cream stage with a fixed frame the four
   destinations take turns filling.

   THIS SUPERSEDES §22-§27's "each destination gets its own bespoke
   placement" brief outright, on the client's own direction: "the scroll
   effect style is messy and flashy, maintain one layout... for the scroll
   effect make it fluid and premium." That brief made sense when it was
   written — four fixed photographs, art-directed once — but this section
   had since picked up a photo swap, a relocation to a different country,
   and a string of one-off fixed-inch margin patches for that one card
   (still visible in git history), and the visible result was four
   differently-shaped image boxes with a different fall-in direction each,
   which is what "messy and flashy" was describing. A single shared frame
   removes the whole failure class: every photograph gets the SAME
   aspect-ratio box (no more per-card crop surprises — the "cutouts" the
   client flagged were different-shaped grid areas cropping each source
   photo differently), the SAME position, and the SAME motion. The
   difference from one destination to the next is now entirely in the
   photograph and the words, which is where it belongs.

   `seq` is on every record and is never read (§1, §27). There are no
   `Lagos · Half day` sublabels either — §27 names that exact string as
   something not to add.

   `tour.fromPrice` — strategy review item 14 (16 Sept), see the note above
   the TOURS array in lib/content.ts. It exists on TOUR-01 only; the other
   three tours render no price line at all rather than a placeholder, so its
   absence has to be silent. It sits below the body copy as a supporting
   detail, in the same small/muted register the CTA label already uses —
   never as a headline, and never as anything but plain text next to the
   existing "Plan my trip" button, which still opens /apply either way — the
   price is information, not a buy button.
   ========================================================================== */

/* Four equal windows across the track, back to back with a small crossfade
   overlap (see `.dest`'s `--in`/`--out` ramps in the CSS module) — a fluid
   handoff rather than a hard cut, and identical for every card rather than
   each one arriving and leaving on its own schedule. */
const SHOT = [
  { enter: 0.16, exit: 0.36 },
  { enter: 0.38, exit: 0.58 },
  { enter: 0.60, exit: 0.80 },
  { enter: 0.82, exit: 9 },
];

const PULL = 8; /* §26 — 4-8px drift, and no more */
const DESKTOP = "(min-width: 901px) and (pointer: fine)";

const MOBILE = "(max-width: 900px)";

export function TourAtlas() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null);
  /* "Plan my trip" goes to /apply, the gated invite flow. Strategy review
     item 11 (15 Sept) had it repointed at the one-step enquiry form; the
     client reversed that on 16 Sept and asked for the previous form back.
     See the fuller note in Nav.tsx. */
  const { navigate } = usePageTransition();

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (t) => {
    scene.current?.style.setProperty("--t", String(t));
  });

  useEffect(() => {
    scene.current?.style.setProperty("--t", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  /* WHEN TO FETCH THE FOUR PHOTOGRAPHS.
     Native lazy loading did not fire for these at all — measured: a plate
     with a valid src, visible, opacity 1 and its rect squarely inside the
     viewport, and the browser never issued the request. The plates are
     absolutely stacked and moved by transform inside a sticky, overflow-
     hidden scene, and Chrome's deferral heuristic does not re-evaluate them.
     The first destination therefore arrived with no image at all.

     The fix is the one this build already uses for the video: watch the
     TRACK — which is a plain, untransformed, unclipped box — and switch the
     images to eager once the section is approaching. Still nothing on the
     critical path; Tours is about ten viewports down. */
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
      { rootMargin: "120% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* MOBILE — a swipeable ring of cards, not a stacked column. §64's stacked
     mobile fallback was the desktop scroll-scrub simply switched off: every
     card sat static at opacity 1, no travel, no arrival — "a bland vertical
     scroll" was the client's own read of it, 26 Aug, and it is accurate.

     The reference is a horizontal deck: cards nearer the centre of the
     screen sit at full size and full opacity; neighbours peeking in from the
     edges sit smaller and dimmer, so the ring itself communicates "there is
     more either side" without a label. `scroll-snap` owns the actual
     motion — real touch momentum from the OS rather than a re-implemented
     drag simulation — and this handler only reads the settled/settling
     scroll position to drive the size and opacity, plus a continuous index
     for the dot indicator's own slide. rAF-throttled so it costs nothing
     between frames; skipped entirely above 900px, where the desktop
     scroll-scrub composition already owns `.dest`. */
  const [dotIndex, setDotIndex] = useState(0);
  useEffect(() => {
    const el = carousel.current;
    if (!el) return;
    let frame = 0;
    const cards = () => Array.from(el.querySelectorAll<HTMLElement>('[data-card]'));

    const read = () => {
      frame = 0;
      if (!window.matchMedia(MOBILE).matches) return;
      const list = cards();
      if (!list.length) return;
      const mid = el.scrollLeft + el.clientWidth / 2;
      list.forEach((card) => {
        const center = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - mid);
        const norm = Math.min(1, dist / (el.clientWidth * 0.62));
        card.style.setProperty("--cardScale", (1 - norm * 0.12).toFixed(3));
        card.style.setProperty("--cardOpacity", (1 - norm * 0.45).toFixed(3));
      });

      /* Continuous rather than snapped — the dot pill slides at the same
         rate the deck does, mid-swipe included, which is what makes it read
         as magnetic rather than a stepped highlight. Cards are uniform
         width with a uniform gap, so the spacing between two consecutive
         centres is one constant step. */
      const step = list.length > 1 ? list[1].offsetLeft - list[0].offsetLeft : 1;
      const first = list[0].offsetLeft + list[0].offsetWidth / 2;
      const idx = Math.max(0, Math.min(list.length - 1, (mid - first) / step));
      setDotIndex(idx);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(read);
    };

    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", read);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* §26 — the active plate drifts with the pointer, the title a third as far.
     Desktop and a fine pointer only, so touch never leaves a stuck offset. */
  const onMove = (e: React.PointerEvent) => {
    const el = scene.current;
    if (!el || !window.matchMedia(DESKTOP).matches) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    el.style.setProperty("--px", `${Math.max(-1, Math.min(1, dx)) * PULL}px`);
    el.style.setProperty("--py", `${Math.max(-1, Math.min(1, dy)) * PULL * 0.6}px`);
  };

  const rest = () => {
    scene.current?.style.setProperty("--px", "0px");
    scene.current?.style.setProperty("--py", "0px");
  };

  return (
    <section className={s.track} ref={track} id="tours" aria-labelledby="tours-h">
      <div className={s.scene} ref={scene} onPointerMove={onMove} onPointerLeave={rest}>
        {/* THE ENTRANCE. Without it the section began with a photograph
            simply arriving and the reader had no idea what they were being
            shown — four places in sequence, unlabelled.

            It first carried V3's own line, "Four we would send our own people
            on." The client's reading was that it makes no sense, and that is
            fair: it needs you to supply an elided noun and catch an idiom
            before it means anything. An opening should not have to be
            decoded. Replaced on the client's choice, 14 Aug.

            The supporting line also states the SHAPE of the four, so the
            reader knows a half day from a three-day route before scrolling
            into them. UPDATED, client direction: TOUR-03 moved from a Lagos
            lagoon crossing ("Badagry Passage") to a Shandong, China route
            ("Canal and Calm"), and on 31 Oct TOUR-02 ("Makers & Markets")
            moved from Lagos to Turkey. This line now reads a half day in
            Lagos, a full day in Turkey, the Shandong route and the Abuja
            route, matching TOURS in lib/content.ts. */}
        <div className={s.intro}>
          <h2 id="tours-h" className={`display ${s.introTitle}`}>
            Curated tours, start to finish.
          </h2>
          <p className={s.introBody}>
            A half day in Lagos, a full day in Turkey, a quiet route through
            Shandong, China, and a three-day route from Abuja. Planned, driven
            and hosted by us.
          </p>
        </div>

        {/* MOBILE ONLY below 900px (see .carousel/.dest in the module CSS) —
            above that width this is inert: display:contents on `.carousel`
            hands the four `<article>`s straight back to `.scene`'s own grid,
            so desktop's absolutely-positioned scroll-scrub composition is
            completely untouched. */}
        <div className={s.carousel} ref={carousel}>
        {TOURS.map((tour, i) => {
          const g = SHOT[i];
          return (
            <article
              key={tour.id}
              className={s.dest}
              data-card
              style={
                {
                  "--enter": g.enter,
                  "--exit": g.exit,
                } as React.CSSProperties
              }
            >
              <div className={s.plate}>
                {/* Mounted only once the section is near, so four large
                    photographs never sit on the critical path (§59). The
                    plate keeps its aspect-ratio box, so nothing shifts when
                    the image arrives.

                    A long detour is worth recording here: in `next dev` the
                    first of these four appeared never to load — valid srcset,
                    correct `sizes`, visible box, and `currentSrc` empty. It
                    was not a page defect. The dev server optimises on demand,
                    TOUR-01 is the largest source in the set at 3.1 MB, and it
                    takes 2.5-4s to produce; `currentSrc` stays empty for the
                    whole of that wait. In a production build all four resolve
                    to w=1024 and load. Measure image behaviour against
                    `next start`, not `next dev`. */}
                {near && (
                  <img
                    {...getImageProps({
                      src: tour.image,
                      alt: tour.alt,
                      width: 1200,
                      height: 900,
                      sizes: "(max-width: 900px) 92vw, 54vw",
                      quality: 80,
                    }).props}
                    alt={tour.alt}
                    decoding="async"
                  />
                )}
              </div>

              <div className={s.copy}>
                <h3 className={`display ${s.title}`}>{tour.title}</h3>
                <p className={s.body}>{tour.body}</p>
                {tour.fromPrice && (
                  <p className={s.price}>From {tour.fromPrice}</p>
                )}
                {/* "Plan my trip" opens /apply, the gated invite flow. The
                    September strategy review (item 11) had this repointed at
                    the one-step enquiry form on 15 Sept; the client reversed
                    that on 16 Sept and asked for the previous form back. See
                    the same note in Nav.tsx. */}
                <MagneticButton
                  as="button"
                  className={s.cta}
                  onClick={() => navigate("/apply")}
                >
                  Plan your trip
                </MagneticButton>
              </div>
            </article>
          );
        })}
        </div>

        {/* The magnetic dot rail — §26's "fluid effect on swipe that feels
            kind of magnetic": one pill continuously tracks the same
            fractional position `dotIndex` above, rather than snapping
            between four fixed highlighted dots, which is what makes it read
            as tied to the finger instead of catching up after the fact. */}
        <div className={s.dots} aria-hidden="true">
          {TOURS.map((tour) => (
            <span key={tour.id} className={s.dot} />
          ))}
          <span
            className={s.dotActive}
            style={{ "--idx": dotIndex } as React.CSSProperties}
          />
        </div>
      </div>
    </section>
  );
}
