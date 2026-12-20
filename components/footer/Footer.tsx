"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useScroll, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { NAV, SOCIALS, NEWSLETTER } from "@/lib/content";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { TransitionLink } from "@/components/page-transition/TransitionLink";
import { CurrencyAttribution } from "@/components/gpt_currency/gpt_Currency";
import s from "./Footer.module.css";

/* ==========================================================================
   THE FOOTER — the page's third dark beat, and its only one that is not one
   of the nine sections. §49's page comment already accounts for two: the
   pull quote and Closing, "the page goes dark twice... which reads as a
   rhyme rather than two worlds." This is deliberately a third and different
   thing — chrome that closes the document, not a tenth section — so it does
   not borrow either of their grounds. It takes ink instead: the one brand
   colour (globals.css — "34% of the mark") that has never yet been a field
   of its own. Cream on ink is 17.77, already proven in the token file.

   THE SIGNATURE, NOT A LOGO LOCKUP. Every full-bleed ground on the page
   spends its object on a photograph — Groups, Academy, Route, Services all
   have one. The footer has none left to spend, so the brand mark itself
   becomes the object: huge, quiet, bleeding off the right edge exactly the
   way Groups' photograph does (§23 — "an object that continues past the
   composition cannot be a container"). It is the full-colour mark, not the
   flat white cut — a monochrome silhouette at low opacity read as a generic
   grey watermark; the actual four brand colours, muted right down, are what
   make it recognisably the mark rather than an unbranded shape, and still
   quiet enough to sit behind the page's last words rather than compete with
   them. It reads as a signature at the foot of a letter, not a badge.

   SOCIAL LINKS ARE THE FEATURED CONTENT, NOT A CORNER OF ICONS. The single
   most generic footer pattern in existence is three 20px monochrome glyphs
   bottom-left of a link column. Given three real accounts to point at, each
   one gets its own row at reading size, in the display face, with a
   hand-drawn badge — the sitemap stays quiet and small because it repeats
   the nav; the socials are new, so they get the weight.

   THE ICONS ARE DRAWN, NOT IMPORTED. §2's icon guidance: marketing icons may
   be illustrative, but a Lucide/Heroicons Instagram-Facebook-LinkedIn set
   would be a completely different geometric language from the mark's hard
   45° cuts and zero corner radius (globals.css: "radius 0 everywhere except
   nav pill, hero buttons, sheet"). Each badge below is a square with one
   corner cut at that same 45°, the platform's own silhouette redrawn flat
   inside it — recognisable, but unmistakably built for this mark, not
   borrowed from a font.

   THE HOVER REUSES AN EXISTING GRAMMAR, NOT A NEW ONE. Story already taught
   the reader that gold sweeping across something means it is becoming real
   (§15's goldPath). The badge fill on hover is the same idea at a different
   scale and speed — a fill wipes in, tuned to hover's 150-300ms band per the
   motion tokens' `ui` curve, not Story's slower `editorial` one. Magnetic
   pull is deliberately withheld — §38 reserves it for the hero's one primary
   CTA — so each row gets MagneticButton's plain lift only.
   ========================================================================== */

/* "Enquire" opens the sheet directly rather than scrolling to Closing and
   asking the visitor to click a second time — see the render below. */

function Glyph({ platform }: { platform: (typeof SOCIALS)[number]["key"] }) {
  const common = { fill: "currentColor" as const };
  if (platform === "instagram") {
    return (
      <svg viewBox="0 0 26 26" width="20" height="20" aria-hidden="true">
        <rect x="3" y="3" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="13" cy="13" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <rect x="16.4" y="6" width="2.3" height="2.3" {...common} />
      </svg>
    );
  }
  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 26 26" width="20" height="20" aria-hidden="true">
        <rect x="11" y="4" width="8" height="4" {...common} />
        <rect x="11" y="6" width="4" height="17" {...common} />
        <rect x="7" y="12" width="10" height="3.4" {...common} />
      </svg>
    );
  }
  if (platform === "youtube") {
    return (
      <svg viewBox="0 0 26 26" width="20" height="20" aria-hidden="true">
        <rect x="3" y="6" width="20" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <polygon points="11,9.5 17,13 11,16.5" {...common} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 26 26" width="20" height="20" aria-hidden="true">
      <rect x="5.6" y="9" width="3.2" height="3.2" {...common} />
      <rect x="5.6" y="14" width="3.2" height="9" {...common} />
      <rect x="12.5" y="14" width="10.2" height="3.2" {...common} />
      <rect x="12.5" y="14" width="3.2" height="9" {...common} />
      <rect x="19.5" y="17" width="3.2" height="6" {...common} />
    </svg>
  );
}

export function Footer() {
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { open } = useEnquiry();

  /* §24-style entrance, reused: the field is already in view by the time
     anyone reaches it (it is the last thing on the page), so this is a
     short arrival rather than a scroll-scrubbed choreography — one write,
     seeded on mount so a restored scroll position never lands mid-field. */
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start 92%", "start 55%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (f) => {
    section.current?.style.setProperty("--f", String(f));
  });

  useEffect(() => {
    section.current?.style.setProperty("--f", String(scrollYProgress.get()));
  }, [scrollYProgress]);

  /* Arriving at /#footer (the apply result's "Follow our socials" link):
     the browser's anchor jump runs before the scroll choreography inserts
     its pin spacers, which then push the footer thousands of pixels below
     where the jump landed — so re-anchor every frame until layout settles. */
  useEffect(() => {
    if (window.location.hash !== "#footer") return;
    let raf = 0;
    const start = performance.now();
    const settle = () => {
      section.current?.scrollIntoView({ block: "end" });
      if (performance.now() - start < 1500) raf = requestAnimationFrame(settle);
    };
    settle();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <footer id="footer" className={s.section} ref={section} aria-label="Site footer">
      <div className={s.mark} aria-hidden="true">
        <Image src="/brand/mark-color.png" alt="" width={512} height={529} sizes="60vw" />
      </div>

      <div className={s.inner}>
        <nav className={s.sitemap} aria-label="Footer">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <TransitionLink id={`gpt-footer-link-${item.label.toLowerCase().replaceAll(" ", "-")}`} href={item.href}>{item.label}</TransitionLink>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => open({ topic: "general" })}>
                Enquire
              </button>
            </li>
          </ul>
        </nav>

        <ul className={s.socials}>
          {SOCIALS.map((soc, i) => (
            <li key={soc.key} style={{ "--i": i } as React.CSSProperties}>
              <MagneticButton
                as="a"
                href={soc.href}
                target="_blank"
                rel="noreferrer"
                className={s.socialRow}
              >
                <span className={s.badge}>
                  <Glyph platform={soc.key} />
                </span>
                <span className={`display ${s.socialLabel}`}>{soc.label}</span>
                <span className={s.socialArrow} aria-hidden="true">
                  ↗
                </span>
              </MagneticButton>
            </li>
          ))}
        </ul>

        {/* THE PERMANENT INLINE HOME — strategy review item 17 / founder's
            revision list item 4.iii (16 Sept). The pop-up
            (components/newsletter/NewsletterPopup.tsx) only ever shows once
            per visitor; this is where anyone who dismissed it, or who never
            triggered it at all, can still find the same zero-commitment
            opt-in. Same field, same copy, same endpoint — see
            lib/content.ts NEWSLETTER and app/api/newsletter/route.ts. */}
        <div className={s.newsletter}>
          <p className={`display ${s.newsletterTitle}`}>{NEWSLETTER.title}</p>
          <p className={s.newsletterBody}>{NEWSLETTER.body}</p>
          <div className={s.newsletterForm}>
            <NewsletterForm variant="dark" />
          </div>
        </div>

        <div className={s.bottom}>
          <div className={s.colophon}>
            <p>Top Nomads © 2026. Handled, not booked.</p>
            <p>Registered in Nigeria, RC 8835619 · 47 Danaturu Crescent, Garki Mall</p>
            <CurrencyAttribution />
          </div>
          <MagneticButton
            as="a"
            href="#top"
            className={s.toTop}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
            }}
          >
            Back to the top
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
}
