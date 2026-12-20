import type { Variants } from "framer-motion";
import { ease, dur } from "./tokens";

/* ==========================================================================
   THE REVEAL VOCABULARY.

   "opacity 0 → 1, translateY 16 → 0" is ONE language, not the language. It
   appears here as `soften` and is used for quiet copy only.

   Everything that matters uses the physical ones: something is uncovered,
   drawn, wiped or displaced. Pick per section and record the choice in the
   section file so the page reads as choreographed rather than templated.

   ⚠ Masked reveals: never put the viewport trigger on the masked element.
   clip-path:inset(100%) gives the target zero intersection area, so the
   observer never fires and the reveal that would uncover it can't run. Put
   initial/whileInView on an unclipped wrapper; let the child inherit.
   ========================================================================== */

/* --- uncovering -------------------------------------------------------- */

/** curtain up — the image is uncovered from the bottom edge */
export const wipeUp: Variants = {
  rest: { clipPath: "inset(100% 0% 0% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: dur.enterImage, ease: ease.editorial },
  },
};

/** curtain down — uncovered from the top edge */
export const wipeDown: Variants = {
  rest: { clipPath: "inset(0% 0% 100% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: dur.enterImage, ease: ease.editorial },
  },
};

/** directional wipe — uncovered left to right */
export const wipeRight: Variants = {
  rest: { clipPath: "inset(0% 100% 0% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: dur.enterImage, ease: ease.editorial },
  },
};

/** the image enters as an object: uncovered AND displaced, settling together */
export const enterAsObject: Variants = {
  rest: { clipPath: "inset(0% 0% 100% 0%)", y: 28, scale: 1.04 },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    y: 0,
    scale: 1,
    transition: { duration: dur.section, ease: ease.editorial },
  },
};

/* --- typography --------------------------------------------------------
   Lines are clipped and pushed up from below their own box. Printed, not
   typed. Never per character.                                             */

export const lineMask: Variants = {
  rest: { y: "108%" },
  enter: { y: "0%", transition: { duration: dur.editorial, ease: ease.editorial } },
};

/* --- drawing ------------------------------------------------------------ */

/** a rule drawn outward from its centre to both margins */
export const drawFromCentre: Variants = {
  rest: { scaleX: 0 },
  enter: { scaleX: 1, transition: { duration: 0.8, ease: ease.editorial } },
};

/** a colour field opening as a surface, not fading in */
export const fieldOpen: Variants = {
  rest: { clipPath: "inset(0% 0% 100% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.75, ease: ease.drawer },
  },
};

/* --- quiet -------------------------------------------------------------
   For body copy, metadata, captions — the things §58 says must stay
   restrained. Small displacement, no mask, no scale.                      */

export const soften: Variants = {
  rest: { opacity: 0, y: 8 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: dur.enterText, ease: ease.ui },
  },
};

export const fade: Variants = {
  rest: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: dur.editorial, ease: ease.ui } },
};

/* --- grouping ---------------------------------------------------------- */

export const group = (each = 0.06, delay = 0): Variants => ({
  rest: {},
  enter: { transition: { staggerChildren: each, delayChildren: delay } },
});

/** an empty parent whose only job is to hold the viewport trigger for masked
 *  children — see the warning at the top of this file */
export const trigger: Variants = { rest: {}, enter: {} };
