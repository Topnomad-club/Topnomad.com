/* Motion tokens — authority §32.
 *
 * Custom ease-out for entrances, smooth ease-in-out for movement, fast exit,
 * short hover feedback. Avoid linear unless something is intentionally
 * mechanical. Never animate top/left/width/height where transform/opacity
 * can achieve the same result.
 *
 * These are the ONLY easing curves in the build. A section that wants its own
 * curve is a section that has drifted. */

export const ease = {
  /* entrances — decelerating, arrives and settles */
  entrance: [0.22, 0.61, 0.36, 1] as const,
  /* movement between two states — symmetric */
  movement: [0.65, 0, 0.35, 1] as const,
  /* exits — leaves quickly, does not linger */
  exit: [0.4, 0, 1, 1] as const,
} as const;

/* Premium spring behaviour for interactive controls (§32). Used for press and
 * release on buttons and nav items, never for scroll-driven work. */
export const spring = {
  press: { type: "spring" as const, stiffness: 520, damping: 32, mass: 0.6 },
  settle: { type: "spring" as const, stiffness: 240, damping: 28, mass: 0.9 },
};

/* Durations, in seconds. The page transition budget is 500–800ms TOTAL
 * (§10) — do not create a 2-second theatrical transition. */
export const duration = {
  hover: 0.22,
  reveal: 0.72,
  settle: 0.9,
  panelIn: 0.38,
  panelOut: 0.42,
  /* A full step/panel content swap (a wizard advancing, a tab changing) —
     Emil's dropdown/modal range (200-500ms), distinct from `panelIn/Out`
     which are specifically the page-transition's full-viewport cover. */
  step: 0.28,
} as const;
