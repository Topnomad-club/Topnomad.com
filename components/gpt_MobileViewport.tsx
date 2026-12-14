"use client";

import { useLayoutEffect, useRef } from "react";

/** Keep chapter geometry stable as phone browser chrome expands or collapses.
 * A genuine width/orientation change still gets a fresh small-viewport height. */
export default function MobileViewport() {
  const probe = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    let width = -1;
    const root = document.documentElement;
    const measure = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth === width) return;
      width = nextWidth;
      if (width <= 780 && probe.current) {
        root.style.setProperty("--gpt-mobile-vh", `${probe.current.getBoundingClientRect().height / 100}px`);
      } else root.style.removeProperty("--gpt-mobile-vh");
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--gpt-mobile-vh");
    };
  }, []);
  return <span ref={probe} aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, width: 0, height: "100svh", visibility: "hidden", pointerEvents: "none" }} />;
}
