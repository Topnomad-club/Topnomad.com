"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { readHomeReturn } from "./gpt_pageReturn";

const KEY = "gpt-home-reload-position";

/** Restore only after this page's asynchronous pin geometry exists. Gallery
 * return/focus restoration remains owned by the page-transition provider. */
export default function HomeScrollRestoration() {
  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const save = () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ y: window.scrollY, width: window.innerWidth }));
      } catch { /* Storage-disabled browsers keep their native fallback. */ }
    };
    window.addEventListener("pagehide", save);
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    let saved: { y: number; width: number } | undefined;
    try { saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") ?? undefined; } catch { /* No saved position. */ }
    // NavigationTiming describes the document's original load, even after client
    // routing. Do not replay an old reload position over a page-return snapshot.
    const reloadedHome = navigation?.type === "reload" && new URL(navigation.name).pathname === "/";
    const shouldRestore = reloadedHome && !readHomeReturn() && !location.hash && saved &&
      Number.isFinite(saved.y) && saved.y > 0 && saved.width === window.innerWidth;
    const stop = () => { cancelled = true; cancelAnimationFrame(frame); };
    const keys = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) stop();
    };

    if (shouldRestore && saved) {
      const target = saved.y;
      const started = performance.now();
      let lastHeight = 0;
      let stableSince = started;
      window.addEventListener("wheel", stop, { passive: true });
      window.addEventListener("touchstart", stop, { passive: true });
      window.addEventListener("keydown", keys);
      const restore = () => {
        if (cancelled) return;
        const now = performance.now();
        const height = document.documentElement.scrollHeight;
        if (height !== lastHeight) { lastHeight = height; stableSince = now; }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const journey = document.querySelector<HTMLElement>(".gpt-jt-root");
        const process = document.querySelector<HTMLElement>(".gpt-process");
        const ready = document.fonts.status === "loaded" && (reduced || (
          (!journey || journey.dataset.motion === "on" || (window.innerWidth <= 780 && window.innerHeight < 600)) &&
          (window.innerWidth <= 900 || process?.dataset.motionReady === "true") &&
          document.documentElement.dataset.chapterHolds === "ready"
        ));
        if ((ready && now - stableSince >= 320) || now - started > 5000) {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          window.scrollTo({ top: target, behavior: "instant" });
          ScrollTrigger.update();
          window.dispatchEvent(new Event("gpt:scroll-restored"));
          document.documentElement.dataset.scrollRestored = "true";
          return;
        }
        frame = requestAnimationFrame(restore);
      };
      frame = requestAnimationFrame(restore);
    }

    return () => {
      stop();
      window.removeEventListener("pagehide", save);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", keys);
      delete document.documentElement.dataset.scrollRestored;
    };
  }, []);
  return null;
}
