"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NAV, NAV_CTA, CONTACT } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { ease, duration } from "@/motion/easing";
import { stagger } from "@/motion/tokens";
import s from "./Nav.module.css";

/* The navigation is quiet and physical. Hover is CSS wherever CSS can do it
   reliably; framer owns anything that must spring or compose with another
   transform, because the two cannot both write `transform` on one element.

   RADICAL BRIEF §6, STAGE B — "Nav arrives with a subtle material/position
   transition." The nav used to be present in the first painted frame, which
   meant the page had no Stage B at all: the headline rose into a frame that
   was already fully dressed. The pill now arrives from 10px above at 120ms,
   before the kicker at 260ms, so the chrome is established first and the
   content then enters it. That order is the whole point of §6 — the site
   should feel like it OPENED, and something has to open first.

   Position, not opacity alone: §1 bans passive fade-only motion, and a pill
   that slides down out of the top edge reads as a physical object taking its
   place over the photograph rather than a layer being switched on. */

/* THE BAR IS NOW HAMBURGER + CENTRED MARK, EVERYWHERE — not a mobile
   fallback of a richer desktop pill. Client's direction, 26 Aug, against a
   reference (Joby): hamburger left, mark dead centre, nothing else floating
   on the image. The nav set (Story/Tours/…) and the enquiry CTA are not
   gone — they moved entirely into the full-screen menu below, which was
   already built to carry them and already speaks the transition system's
   own colour-panel language. */
export function Nav({ light = false }: { light?: boolean } = {}) {
  /* NAV_CTA OPENS /apply — THE GATED INVITE FLOW — AND THAT IS DELIBERATE.
     The September strategy review (item 11) argued the opposite: that the
     three-step application behind every "Plan Your Trip" is what costs the
     site leads, and that the button should open the one-step enquiry form
     instead. That was implemented on 15 Sept and then REVERSED by the client
     on 16 Sept, who asked for the previous form back. The exclusivity copy
     the same review wanted removed is now the page's own opening statement
     (see LINES in EditorialStatement.tsx), so the gate is the positioning,
     not an oversight. Do not "fix" this back to the enquiry form without the
     client asking for it. */
  const { navigate } = usePageTransition();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  /* Lock the document, not the body — overflow:hidden on body fights the
     overflow-x that keeps sticky alive. Recorded in 03-build.md as a real
     regression. */
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    navigate(href, "#gpt-v1-menu-button");
  };

  return (
    <>
      <nav
        className={`${s.wrap} ${light ? s.onLight : ""}`}
        aria-label="Primary"
      >
        <button
          id="gpt-v1-menu-button"
          className={s.menuBtn}
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label="Open menu"
        >
          <span className={s.bars} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>

        {/* The wordmark is not read next to the icon by default — it only
            appears on hover/focus, so the centre of the bar stays a single
            quiet mark rather than a lockup. `light` also picks a genuinely
            different FILE, not a CSS recolour: the icon is a flat white cut
            over the video and the full multi-colour mark once the ground
            is light (/enquire), the same distinction Footer.tsx already
            draws for the same reason. */}
        <a
          className={s.mark}
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            go("#top");
          }}
        >
          <Image
            src={light ? "/brand/mark-color.png" : "/brand/mark-white.png"}
            alt="Top Nomads"
            width={40}
            height={41}
            priority
          />
          {/* The reveal is a grid-track transition (0fr → 1fr), not a
              max-width/width one — this is the one place in the file that
              deliberately trades a strict transform/opacity-only rule for
              a still-compositor-friendly path, because the icon has to stay
              visually centred at rest, which needs the wordmark's LAYOUT
              width to actually be zero when hidden, not just clipped. */}
          <span className={s.markNameTrack}>
            <span className={s.markName}>Top Nomads</span>
          </span>
        </a>

        <button
          type="button"
          className={s.navCta}
          onClick={() => navigate("/apply")}
        >
          <span className={s.navCtaLabel}>
            {NAV_CTA.label}
            <span className={s.navCtaUnderline} aria-hidden="true" />
          </span>
          <span className={s.navCtaArrow} aria-hidden="true">
            ↗
          </span>
        </button>
      </nav>

      {/* The menu opens as a full-screen state rather than a dropdown —
          the behaviour observed in Inspiration 03, and the same colour-panel
          language as the page transition, so the site reads as one system.

          PORTALED TO document.body — `.sheet`/`.sheetClose` are
          `position: fixed; inset: 0`, which only pins to the VIEWPORT if no
          ancestor establishes its own containing block. `filter`,
          `transform`, and `backdrop-filter` on an ancestor all do exactly
          that per spec. `/apply` wraps Nav in a `.navWrap` with
          `backdrop-filter` (needed to hide content sliding under the sticky
          bar), which silently turned that 88px sticky strip into the
          sheet's "viewport" instead of the real one — the full-screen menu
          rendered squashed into an 88px-tall box with page content showing
          through below it. Portaling escapes this for good, on this page
          and any future one that wraps Nav in anything with its own
          stacking context. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  id="nav-sheet"
                  className={s.sheet}
                  initial={
                    reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }
                  }
                  animate={
                    reduce
                      ? { opacity: 1 }
                      : {
                          clipPath: "inset(0 0 0% 0)",
                          transition: {
                            duration: duration.panelIn,
                            ease: ease.entrance,
                          },
                        }
                  }
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          clipPath: "inset(0 0 100% 0)",
                          transition: {
                            duration: duration.panelOut,
                            ease: ease.exit,
                          },
                        }
                  }
                >
                  {/* STRATEGY REVIEW ITEM 16, 16 SEPT — "The hamburger menu
                      opens as a blank panel for close to a second before the
                      nav links render." It measured out exactly that: a
                      0.16s base delay before the FIRST link even started,
                      each subsequent item pushed 0.05s further, and each one
                      then taking a full 0.5s to fade/slide in — so the last
                      link (i=4) didn't finish until 0.16+4*0.05+0.5 = 0.86s,
                      and the CTA after it ran to 0.16+5*0.05+0.5 = 0.91s.
                      The panel's own clip-path reveal (`duration.panelIn`,
                      380ms) was long done by then, so visitors sat looking
                      at a fully-painted, empty colour field for most of a
                      second — read as the page freezing, not loading, per
                      the review.

                      Fix is to stop inventing delay/duration numbers and let
                      the links start WITH the panel instead of after it: no
                      base delay (the first link now begins at the same
                      instant as the panel's clip-path), a per-item stagger
                      of `stagger.tight` (30ms — the fast end of the 30-80ms
                      house range in motion/tokens.ts, chosen so five links
                      plus the CTA don't outlast the panel), and each item's
                      own fade/slide shortened to the existing `duration.hover`
                      (220ms) instead of the old unsourced 500ms. Last item
                      (the CTA, 6th stagger slot) now starts at
                      5*0.03 = 0.15s and is visually settled by ~0.37s —
                      panel and links now read as arriving together, and
                      `ease.entrance`'s front-loaded curve (documented
                      elsewhere in this codebase to look done well before its
                      nominal duration elapses) means it settles sooner than
                      that number suggests. */}
                  <div>
                    {NAV.map((item, i) => (
                      <motion.a
                        key={item.href}
                        className={`${s.sheetLink} display`}
                        href={item.href}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: {
                            delay: reduce ? 0 : i * stagger.tight,
                            duration: duration.hover,
                            ease: ease.entrance,
                          },
                        }}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                          e.preventDefault();
                          go(item.href);
                        }}
                      >
                        {item.label}
                      </motion.a>
                    ))}
                  </div>

                  {/* The enquiry action lives here now that the mobile bar no
                  longer carries it — one tap from the menu, and still the
                  first thing in it. */}
                  <motion.button
                    type="button"
                    className={s.sheetCta}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: reduce ? 0 : NAV.length * stagger.tight,
                        duration: duration.hover,
                        ease: ease.entrance,
                      },
                    }}
                    onClick={() => {
                      go("/apply");
                    }}
                  >
                    {NAV_CTA.label}
                  </motion.button>

                  <div className={s.sheetFoot}>
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  </div>
                </motion.div>

                <button className={s.sheetClose} onClick={() => setOpen(false)}>
                  Close
                </button>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
