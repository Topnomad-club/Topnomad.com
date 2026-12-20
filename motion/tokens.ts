/* ==========================================================================
   MOTION TOKENS — the single source for every curve and duration.

   Four curves, four durations. A section that wants its own curve has
   drifted; add a reason here or use an existing one.
   ========================================================================== */

export const ease = {
  /* UI — fast, decisive, decelerating hard. Buttons, nav, small state. */
  ui: [0.23, 1, 0.32, 1] as const,
  /* SMOOTH — symmetric in/out. Movement between two positions. */
  smooth: [0.77, 0, 0.175, 1] as const,
  /* EDITORIAL — long deceleration. Type and image reveals. */
  editorial: [0.16, 1, 0.3, 1] as const,
  /* DRAWER — panels and colour fields entering over content. */
  drawer: [0.32, 0.72, 0, 1] as const,
  /* EXIT — the only accelerating curve. Never for entrances. */
  out: [0.4, 0, 1, 1] as const,
} as const;

/* Enter is deliberate. Exit is faster. Never symmetric. */
export const dur = {
  fast: 0.15,
  ui: 0.25,
  editorial: 0.65,
  section: 0.9,

  enterImage: 0.65,
  enterText: 0.4,
  exitImage: 0.3,
  exitText: 0.2,
} as const;

/* Physical response for anything the pointer touches. */
export const spring = {
  press: { type: "spring" as const, stiffness: 520, damping: 32, mass: 0.6 },
  magnetic: { type: "spring" as const, stiffness: 260, damping: 22, mass: 0.5 },
  settle: { type: "spring" as const, stiffness: 240, damping: 28, mass: 0.9 },
};

/* Stagger: 30–80ms. Long enough to read as a group arriving, short enough
   never to make the last item feel late. */
export const stagger = { tight: 0.03, normal: 0.06, loose: 0.08 } as const;

/* Viewport triggers. `once` always — a section that re-animates every time
   it passes is a motion demo. */
export const seen = { once: true, amount: 0.25 } as const;
export const seenEarly = { once: true, amount: 0.1 } as const;

/* --- legacy aliases, removed as each section is migrated --------------- */
export const duration = {
  hover: dur.ui,
  reveal: dur.editorial,
  settle: dur.section,
  panelIn: 0.38,
  panelOut: 0.42,
} as const;
