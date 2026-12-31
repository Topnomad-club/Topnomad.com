"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** iPhone browsers scroll on a separate thread from the page, so the held
 * Journey, Tours and People stages shook while they were being redrawn.
 * Running the scroll through GSAP keeps both in the same frame. */
export default function PhoneScrollSync() {
  useEffect(() => {
    if (!/iPhone|iPod/.test(navigator.userAgent) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.normalizeScroll({
      type: "touch",
      allowNestedScroll: true,
      // Close to the native glide: a short push stops soon, a flick carries.
      momentum: (self: Observer) => Math.min(2.4, 0.6 + Math.abs(self.velocityY) / 1400),
    });
    return () => { ScrollTrigger.normalizeScroll(false); };
  }, []);
  return null;
}
