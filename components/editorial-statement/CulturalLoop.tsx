"use client";

import { useReducedMotion } from "framer-motion";

/* VIDEO-01 — the one cultural dance clip. A premium, scarce asset.
 *
 * §44's requirements, all met:
 *   short (8.0s) · silent (audio stripped at encode, plus muted)
 *   compressed (5.13 MB → 1.32 MB / 0.84 MB) · responsive source
 *   poster · no controls · playsInline · lazy — nothing blocks initial load
 *
 * The experience stays visually complete if the footage never arrives: the
 * poster is a real still from the clip and carries the composition alone, so
 * a failed or blocked video costs nothing.
 *
 * WHETHER THE SECTION IS NEAR IS NOT DECIDED HERE. §17 requires the plate to
 * be fully closed until it opens, and a closed clip-path is zero area — an
 * IntersectionObserver mounted inside it can never fire, so the video would
 * silently never load while the DOM looked perfectly correct. The parent
 * watches an unclipped element and passes the answer down.
 *
 * Under reduced motion the video never mounts at all; the poster is the
 * designed resting state (§47).
 */

export function CulturalLoop({ near }: { near: boolean }) {
  const reduce = useReducedMotion();

  if (!near || reduce) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/video/VIDEO-01-poster.webp"
        alt="A masquerade dancer performing at an event, filmed from the audience."
        width={720}
        height={1280}
        /* Four viewports below the fold — nothing here belongs on the
           critical path (§44). */
        loading="lazy"
      />
    );
  }

  return (
    <video
      poster="/video/VIDEO-01-poster.webp"
      muted
      playsInline
      loop
      autoPlay
      preload="none"
      aria-label="A masquerade dancer performing at an event, filmed from the audience."
    >
      {/* phones take the smaller encode — no device downloads the 720 file
          it cannot use */}
      <source src="/video/VIDEO-01-540.mp4" type="video/mp4" media="(max-width: 760px)" />
      <source src="/video/VIDEO-01-720.mp4" type="video/mp4" />
    </video>
  );
}
