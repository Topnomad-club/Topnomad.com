"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Latest user override: a brief settled hold in 07, 08 and 09. This consumes
// scroll distance, not wall-clock time. No wheel/touch cancellation or scroll lock.
export default function ChapterPauses() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    let disposed = false;
    let context: gsap.Context | undefined;
    let frame = 0;
    let refreshTimer = 0;
    const roots = ["campaign-spotlights", "top-nomad-standard", "where-next"]
      .map(id => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node));
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => { if (!disposed) ScrollTrigger.refresh(true); }, 280);
    };
    const observer = new ResizeObserver(scheduleRefresh);
    const start = () => {
      if (disposed) return;
      const journey = document.querySelector<HTMLElement>(".gpt-jt-root");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const shortPhone = window.matchMedia("(max-width: 780px) and (max-height: 599px)").matches;
      if (!reduced && !shortPhone && journey && journey.dataset.motion !== "on") { frame = requestAnimationFrame(start); return; }
      context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add({ mobile: "(max-width: 760px)", desktop: "(min-width: 761px)", compactTrust: "(max-width: 780px)", reduced: "(prefers-reduced-motion: reduce)" }, match => {
          if (match.conditions?.reduced || match.conditions?.compactTrust) {
            document.documentElement.dataset.chapterHolds = "ready";
            return () => { delete document.documentElement.dataset.chapterHolds; };
          }
          const mobile = Boolean(match.conditions?.mobile);
          roots.forEach((root, index) => {
            if (root.id === "top-nomad-standard" && match.conditions?.compactTrust) return;
            const content = root.querySelector<HTMLElement>("[data-chapter-content]");
            if (content) observer.observe(content);
            ScrollTrigger.create({
              id: `gpt-chapter-hold-${index + 7}`,
              trigger: root,
              // On long/mobile layouts, finish reading down to the bottom before
              // holding. Never pin an unread lower half outside the viewport.
              start: () => `top top-=${Math.max(0, root.offsetHeight - window.innerHeight)}`,
              end: () => `+=${Math.round(Math.min(mobile ? 150 : 240, window.innerHeight * (mobile ? .16 : .28)))}`,
              pin: true, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
              // Opt into GSAP's document-position sort. Negative priorities put
              // these spacers after downstream reveal measurements and make
              // the closing/footer enter prematurely after a refresh.
              refreshPriority: 0,
              onRefresh: self => {
                root.dataset.holdStart = String(Math.round(self.start));
                root.dataset.holdEnd = String(Math.round(self.end));
              },
              onToggle: self => { root.dataset.holding = self.isActive ? "true" : "false"; },
            });
          });
          document.documentElement.dataset.chapterHolds = "ready";
          return () => {
            observer.disconnect();
            roots.forEach(root => { delete root.dataset.holdStart; delete root.dataset.holdEnd; delete root.dataset.holding; });
            delete document.documentElement.dataset.chapterHolds;
          };
        });
        return () => media.revert();
      });
      ScrollTrigger.refresh();
    };
    void document.fonts.ready.then(start);
    return () => { disposed = true; cancelAnimationFrame(frame); window.clearTimeout(refreshTimer); observer.disconnect(); context?.revert(); };
  }, []);
  return null;
}
