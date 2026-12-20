"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import { spring } from "@/motion/tokens";

/* ==========================================================================
   THE BUTTON SYSTEM — one anatomy: rest → hover → focus → press → release.
   Radical brief §37: every CTA needs all four states, and they must feel
   physical.

     REST     calm material
     HOVER    the button lifts 2px — §37. The lift runs through the same
              spring as the magnetic pull, so a magnetic button lifting and
              a plain button lifting are the same gesture at two amplitudes.
     PRESS    scale 0.975, immediate
     RELEASE  the spring carries it back — §37's "small spring back"

   THE LIFT IS GEOMETRY, NEVER COLOUR. Hover changes elevation and position
   only. A hover that lightens a filled button is the recorded way this build
   lost label contrast before (V3-SPREAD-SPEC §2A.9), so the rule is
   structural here rather than a note in the CSS.

   Magnetic pull is for the PRIMARY CTA only (§38). Max 6px x / 5px y. The
   button nudges toward the pointer; it must never feel like it is chasing it.

   Pointer tracking runs on motion values written straight to the transform.
   No React state — a re-render per pointermove would re-render the page. The
   lift composes into the SAME motion value rather than a `whileHover` y,
   because framer's inline transform and a CSS hover transform cannot both
   own translation on one element; the last writer silently wins.

   Reduced motion drops pull and lift entirely and keeps press feedback,
   which is information rather than decoration.
   ========================================================================== */

type Props = {
  as?: "a" | "button";
  href?: string;
  children: ReactNode;
  className?: string;
  magnetic?: boolean;
  /* Opt out only where the element is not a button-shaped object. */
  lift?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  target?: string;
  rel?: string;
};

const PULL_X = 6;
const PULL_Y = 5;
const LIFT = 2; /* §37 suggests -1 to -2px. This is the top of that range. */

export function MagneticButton({
  as = "a",
  href,
  children,
  className,
  magnetic = false,
  lift = true,
  onClick,
  ...rest
}: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, spring.magnetic);
  const y = useSpring(my, spring.magnetic);

  const pull = magnetic && !reduce;
  const canLift = lift && !reduce;

  /* Pull and lift are two contributions to one translation. Kept in refs and
     recombined on every event, so neither can overwrite the other — the bug
     this shape prevents is the lift vanishing the moment the pointer moves. */
  const pullX = useRef(0);
  const pullY = useRef(0);
  const hovered = useRef(false);

  const apply = () => {
    mx.set(pullX.current);
    my.set(pullY.current + (hovered.current && canLift ? -LIFT : 0));
  };

  const onEnter = () => {
    hovered.current = true;
    apply();
  };

  const onMove = (e: React.PointerEvent) => {
    if (pull && ref.current) {
      const r = ref.current.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      pullX.current = Math.max(-1, Math.min(1, dx)) * PULL_X;
      pullY.current = Math.max(-1, Math.min(1, dy)) * PULL_Y;
    }
    if (!hovered.current) hovered.current = true;
    apply();
  };

  const release = () => {
    hovered.current = false;
    pullX.current = 0;
    pullY.current = 0;
    apply();
  };

  const Comp = as === "button" ? motion.button : motion.a;

  return (
    <Comp
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      href={as === "a" ? href : undefined}
      className={className}
      style={{ x, y }}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={release}
      onPointerCancel={release}
      /* Keyboard focus gets the same lift as hover — §37 lists focus as a
         real state, and a keyboard user should see the button respond. */
      onFocus={onEnter}
      onBlur={release}
      /* Always defined — see Nav.tsx on why a conditional gesture prop
         breaks hydration. Press is information, so §47 keeps it. */
      whileTap={{ scale: 0.975 }}
      transition={spring.press}
      onClick={onClick}
      {...rest}
    >
      {children}
    </Comp>
  );
}
