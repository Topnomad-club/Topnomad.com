import type { Variants } from "framer-motion";
import { ease, duration } from "./easing";

/* Section reveal vocabulary — authority §11.
 *
 * "Do not reveal every section identically. Use a shared vocabulary — opacity,
 * slight vertical translation, clip-path, image masking, rule drawing,
 * staggered text, subtle scale, occasional parallax — but VARY THE COMBINATION
 * depending on the section. The page should feel choreographed, not templated."
 *
 * So this file deliberately does NOT export one `fadeUp` that every section
 * imports. It exports the vocabulary. Each section composes its own entrance
 * from these parts, and the composition is recorded in the section file.
 *
 * Intensity is ranked, not even (§31):
 *   1 page transition · 2 route · 3 tours · 4 image reveals
 *   5 services · 6 academy · 7 micro-interactions                        */

/* --- the parts ------------------------------------------------------- */

export const opacityIn: Variants = {
  rest: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: duration.reveal, ease: ease.entrance } },
};

/* Slight vertical translation. "Slight" is the operative word — 16px, not 60. */
export const riseIn: Variants = {
  rest: { opacity: 0, y: 16 },
  enter: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: ease.entrance } },
};

/* Image masking — the image is uncovered rather than faded. Used where an
 * image should feel revealed as a physical object (§11, §14).
 *
 * TRAP, measured on this build: never put the viewport trigger on the element
 * that carries the mask. `clip-path: inset(100%)` clips the target to zero
 * area, Chromium's IntersectionObserver then reports no intersection, the
 * threshold is never met, and the animation that would un-mask it never runs.
 * The element hides itself too well for the reveal to fire. Put
 * initial/whileInView on an UNCLIPPED wrapper and let the masked child inherit
 * the variant label. */
export const maskUp: Variants = {
  rest: { clipPath: "inset(100% 0% 0% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: duration.settle, ease: ease.entrance },
  },
};

export const maskLeft: Variants = {
  rest: { clipPath: "inset(0% 100% 0% 0%)" },
  enter: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: duration.settle, ease: ease.entrance },
  },
};

/* Rule drawing. Scales on X from a named origin — transform only, never width. */
export const ruleDraw: Variants = {
  rest: { scaleX: 0 },
  enter: { scaleX: 1, transition: { duration: 0.82, ease: ease.entrance } },
};

/* Subtle scale. 1.04 → 1, not 1.3 → 1. */
export const settleIn: Variants = {
  rest: { opacity: 0, scale: 1.04 },
  enter: {
    opacity: 1,
    scale: 1,
    transition: { duration: duration.settle, ease: ease.entrance },
  },
};

/* --- staggering ------------------------------------------------------ */

/* Supporting copy enters AFTER the main visual establishes the state — this is
 * observed behaviour #6 in the interaction notes, not an invention. */
export const stagger = (each = 0.08, delay = 0): Variants => ({
  rest: {},
  enter: { transition: { staggerChildren: each, delayChildren: delay } },
});

/* --- viewport trigger ------------------------------------------------
 * IntersectionObserver via Framer's viewport API (§33). `once` matters: a
 * section that re-animates every time it scrolls past is a motion demo.
 * Sections settle and stay still (§2).                                   */
export const inView = { once: true, amount: 0.25 } as const;
export const inViewEarly = { once: true, amount: 0.12 } as const;
