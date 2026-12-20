"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter, usePathname } from "next/navigation";
import { ease, duration } from "@/motion/easing";
import { navigationReturnTop, readCampaignReturn, readPageReturn, saveNavigationDeparture, type NavigationSnapshot } from "@/components/gpt_trips/gpt_navigationReturn";

// Keep v1's existing three-sheet visual language. Route commit and return restoration
// happen under the finished cover, not on a timer that races the destination mount.
const PANELS = ["var(--color-savanna)", "var(--color-terra-700)", "var(--color-cream)"];
const DESTINATION_LEAD: Record<string, string> = {
  "/tours": "var(--color-savanna)", "/groups": "var(--color-sage)",
  "/academy": "var(--color-terra-700)", "/services": "var(--color-gold)",
  "/journal": "var(--color-cream-soft)", "/about": "var(--color-savanna-900)",
  "/enquire": "var(--color-ochre-700)", "/apply": "var(--color-terra-700)",
};
type Ctx = { navigate: (href: string, selector?: string, returning?: boolean) => void; isTransitioning: boolean };
const TransitionContext = createContext<Ctx>({ navigate: () => {}, isTransitioning: false });
export const usePageTransition = () => useContext(TransitionContext);

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [covering, setCovering] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [lead, setLead] = useState<string | null>(null);
  const busy = useRef(false);
  const pending = useRef<{ href: string; path: string; committed: boolean; snapshot: NavigationSnapshot | null } | null>(null);
  const currentPath = useRef(pathname);
  const focusAfterReveal = useRef<string | undefined>(undefined);

  const finish = useCallback(() => {
    busy.current = false;
    pending.current = null;
    setTransitioning(false);
    if (focusAfterReveal.current) document.querySelector<HTMLElement>(focusAfterReveal.current)?.focus({ preventScroll: true });
    focusAfterReveal.current = undefined;
  }, []);

  const onCoverEntered = useCallback(() => {
    const destination = pending.current;
    if (!destination || destination.committed) return;
    destination.committed = true;
    router.push(destination.href, { scroll: false });
  }, [router]);

  const navigate = useCallback((href: string, selector?: string, returning = false) => {
    if (busy.current) return;
    const destination = new URL(href.startsWith("#") && pathname !== "/" ? `/${href}` : href, window.location.origin);
    if (destination.origin !== window.location.origin || !["http:", "https:"].includes(destination.protocol)) return;
    const fullHref = destination.pathname + destination.search + destination.hash;
    const currentHref = window.location.pathname + window.location.search + window.location.hash;
    if (fullHref === currentHref && !destination.hash) return;
    if (destination.pathname === pathname && destination.hash) {
      let target: HTMLElement | null = null;
      try { target = document.getElementById(decodeURIComponent(destination.hash.slice(1))); } catch { return; }
      target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (target) window.history.pushState(window.history.state, "", fullHref);
      return;
    }
    if (fullHref === currentHref) return;
    // Filter/topic changes within the same page do not mount a new pathname.
    // They need no cover, otherwise the pathname-based reveal could never run.
    if (destination.pathname === pathname) {
      router.push(fullHref, { scroll: false });
      return;
    }
    const origin = returning ? readCampaignReturn(pathname) : null;
    const saved = origin?.href === fullHref ? origin
      : !destination.hash && (returning || destination.pathname === "/" || destination.pathname === "/campaigns") ? readPageReturn(destination.pathname) : null;
    saveNavigationDeparture(fullHref, selector, returning);
    busy.current = true;
    pending.current = { href: fullHref, path: destination.pathname, committed: false, snapshot: saved };
    setLead(DESTINATION_LEAD[destination.pathname] ?? null);
    setTransitioning(true);
    setCovering(true);
    router.prefetch(fullHref);
    if (reduce) onCoverEntered();
  }, [router, pathname, reduce, onCoverEntered]);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const pop = () => {
      if (window.location.pathname === currentPath.current) return;
      busy.current = true;
      pending.current = {
        href: window.location.pathname + window.location.search + window.location.hash,
        path: window.location.pathname, committed: true,
        snapshot: readPageReturn(window.location.pathname),
      };
      setTransitioning(true);
      setCovering(true);
    };
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("popstate", pop);
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    currentPath.current = pathname;
    const destination = pending.current;
    if (!busy.current || !destination?.committed || destination.path !== pathname) return;
    let cancelled = false;
    let frame = 0;
    let timer = 0;
    const started = performance.now();
    let previousHeight = -1;
    let stableSince = started;
    const settle = () => {
      if (cancelled) return;
      const now = performance.now();
      const height = document.documentElement.scrollHeight;
      if (height !== previousHeight) stableSince = now;
      previousHeight = height;
      const prepared = pathname === "/campaigns"
        ? Boolean(document.querySelector('[data-trips-ready="true"]'))
        : !/^\/campaigns\/[^/]+$/.test(pathname) || window.matchMedia("(prefers-reduced-motion: reduce)").matches
          || Boolean(document.querySelector('[data-motion-ready="true"]'));
      if ((!prepared || now - stableSince < 80) && now - started < 1800) {
        frame = requestAnimationFrame(settle); return;
      }
      const snapshot = destination.snapshot;
      if (snapshot) {
        const anchor = snapshot.selector ? document.querySelector<HTMLElement>(snapshot.selector) : null;
        window.scrollTo({ top: navigationReturnTop(snapshot, window.innerWidth, window.innerHeight,
          anchor ? anchor.getBoundingClientRect().top + window.scrollY : undefined), behavior: "instant" });
        focusAfterReveal.current = snapshot.selector;
      } else if (new URL(destination.href, window.location.origin).hash) {
        const hash = new URL(destination.href, window.location.origin).hash;
        try { document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: "start" }); } catch { /* Malformed hash has no target. */ }
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        focusAfterReveal.current = pathname === "/campaigns" ? "#gpt-trips-heading"
          : /^\/campaigns\/[^/]+$/.test(pathname) ? "#gpt-campaign-title" : undefined;
      }
      // Scroll-driven v1 fields and the sales deck synchronize beneath the cover.
      window.dispatchEvent(new Event("scroll"));
      frame = requestAnimationFrame(() => {
        if (cancelled) return;
        setCovering(false);
        if (reduce) finish();
      });
    };
    // Fonts cannot leave the visitor indefinitely covered if a font request fails.
    const fonts = document.fonts?.ready ?? Promise.resolve();
    void Promise.race([fonts, new Promise(resolve => { timer = window.setTimeout(resolve, 500); })]).then(() => {
      window.clearTimeout(timer);
      if (!cancelled) settle();
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, [pathname, reduce, finish]);

  return <TransitionContext.Provider value={{ navigate, isTransitioning: transitioning }}>
    {children}
    <AnimatePresence onExitComplete={finish}>
      {covering && !reduce && <div className="pointer-events-none fixed inset-0 z-[999]" aria-hidden="true" data-gpt-route-cover>
        {PANELS.map((colour, i) => <motion.div key={i} className="absolute inset-0 origin-bottom"
          style={{ background: i === 0 && lead ? lead : colour }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1, transition: { duration: duration.panelIn, ease: ease.entrance, delay: i * .055 } }}
          onAnimationComplete={i === PANELS.length - 1 ? onCoverEntered : undefined}
          exit={{ scaleY: 0, transformOrigin: "top", transition: { duration: duration.panelOut, ease: ease.exit, delay: (PANELS.length - 1 - i) * .055 } }}
        />)}
      </div>}
    </AnimatePresence>
  </TransitionContext.Provider>;
}
