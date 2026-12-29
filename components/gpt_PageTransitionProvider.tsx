"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clearHomeReturn, homeLayoutReady, homeReturnTop, HOME_RETURN_WAIT_MS, readHomeReturn, saveHomeReturn, waitForPageFonts, type HomeReturn } from "./gpt_pageReturn";
import styles from "./gpt_CampaignExperience.module.css";
import { clearGalleryReturn, clearTripsReturn, readCampaignReturn, readGalleryReturn, readTripsReturn, saveCampaignReturn, saveGalleryReturn, saveTripsReturn, tripsDestination, savePlanReturn, readPlanReturn, clearPlanReturn } from "./gpt_trips/gpt_tripsReturn";

type TransitionContextValue = { navigate: (href: string, restoreSelector?: string, returnToSource?: boolean) => void; transitioning: boolean };
type Phase = "idle" | "cover" | "covered" | "reveal";
const normalizePath = (path: string) => path.replace(/\/+$/, "") || "/";
const TransitionContext = createContext<TransitionContextValue | null>(null);

function restoreSourceFocus(selector: string) {
  const source = document.querySelector<HTMLElement>(selector);
  const target = source?.closest("[inert]")
    ? document.querySelector<HTMLElement>(".gpt-nav-right .gpt-menu-button") : source;
  target?.focus({ preventScroll: true });
}

export function usePageTransition() {
  const value = useContext(TransitionContext);
  if (!value) throw new Error("usePageTransition must be used inside PageTransitionProvider");
  return value;
}

export default function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = normalizePath(usePathname());
  const overlayRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const blocksRef = useRef<(HTMLSpanElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const lockedRef = useRef(false);
  const transitionTimer = useRef<number>(0);
  const pendingRef = useRef<string | null>(null);
  const pendingHashRef = useRef("");
  const aliveRef = useRef(true);
  const homeReturnRef = useRef<HomeReturn | null>(null);
  const currentPathRef = useRef(pathname);
  const [phase, setPhase] = useState<Phase>("idle");

  const saveHome = useCallback((selector?: string) => {
    homeReturnRef.current = saveHomeReturn(selector);
  }, []);

  // A route may fail to hydrate or canonicalize a trailing slash.
  // Never leave an opaque transition covering the underlying page.
  const clearCover = useCallback(() => {
    window.clearTimeout(transitionTimer.current);
    timelineRef.current?.kill();
    if (overlayRef.current) gsap.set(overlayRef.current, { clearProps: "visibility" });
    lockedRef.current = false;
    pendingRef.current = null;
    pendingHashRef.current = "";
    setPhase("idle");
  }, []);
  const armCoverDeadline = useCallback((destination?: string) => {
    window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(() => {
      const arrived = !pendingRef.current || normalizePath(window.location.pathname) === pendingRef.current;
      clearCover();
      if (!arrived && destination) window.location.assign(destination);
    }, 3600);
  }, [clearCover]);
  const navigate = useCallback((href: string, restoreSelector?: string, returnToSource = false) => {
    if (lockedRef.current || href === pathname) return;
    const destination = tripsDestination(href);
    const targetPath = normalizePath(new URL(destination, window.location.origin).pathname);
    if (targetPath === pathname) { router.push(destination, {scroll:false}); return; }
    lockedRef.current = true;
    pendingRef.current = targetPath;
    armCoverDeadline(destination);
    pendingHashRef.current = returnToSource || destination === readTripsReturn()?.href || destination === readGalleryReturn()?.href
      ? "" : new URL(destination, window.location.origin).hash;
    if (pathname === "/") saveHome(restoreSelector);
    if (pathname === "/campaigns") saveTripsReturn(restoreSelector);
    if (!returnToSource) saveCampaignReturn(pendingRef.current, restoreSelector);
    if (pendingRef.current.endsWith("/gallery")) saveGalleryReturn(restoreSelector, pendingRef.current);
    if (pendingRef.current === "/plan") savePlanReturn(restoreSelector);
    // Fetch the destination during cover, not after the animation has finished.
    router.prefetch(destination);
    setPhase("cover");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("covered");
      router.push(destination, { scroll: false });
      return;
    }
    // No route mutation until every vertical block has finished covering.
    timelineRef.current?.kill();
    timelineRef.current = gsap.timeline({ onComplete: () => {
      setPhase("covered");
      router.push(destination, { scroll: false });
    } })
      .set(overlayRef.current, { visibility: "visible" })
      .set(blocksRef.current, { scaleX: 0, transformOrigin: "left center" })
      .to(blocksRef.current, { scaleX: 1, duration: .24, stagger: .009, ease: "power3.out" }, 0)
      .fromTo(markRef.current, { opacity: 0 }, { opacity: 1, duration: .12 }, .16);
  }, [pathname, router, saveHome, armCoverDeadline]);

  useEffect(() => {
    // Native links and campaign GET forms keep their no-JavaScript semantics,
    // while hydrated internal departures share the shell's covered route commit.
    const click = (event: globalThis.MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || normalizePath(url.pathname) === normalizePath(location.pathname)) return;
      event.preventDefault();
      navigate(url.pathname + url.search + url.hash, anchor.id ? `#${anchor.id}` : undefined);
    };
    const submit = (event: SubmitEvent) => {
      const form = event.target;
      if (event.defaultPrevented || !(form instanceof HTMLFormElement) || form.method.toLowerCase() !== "get" || form.target) return;
      const url = new URL(form.action, location.href);
      if (url.origin !== location.origin || normalizePath(url.pathname) !== "/plan") return;
      event.preventDefault();
      const data = new FormData(form, event.submitter);
      url.search = "";
      data.forEach((value, key) => { if (typeof value === "string") url.searchParams.append(key, value); });
      navigate(url.pathname + url.search, event.submitter?.id ? `#${event.submitter.id}` : undefined);
    };
    document.addEventListener("click", click);
    document.addEventListener("submit", submit);
    return () => { document.removeEventListener("click", click); document.removeEventListener("submit", submit); };
  }, [navigate]);

  useEffect(() => {
    aliveRef.current = true;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    // Browser history cannot wait for an outgoing animation. Cover synchronously
    // before React commits its incoming surface, then use the same reveal path.
    const pop = () => {
      if (normalizePath(window.location.pathname) === currentPathRef.current) return;
      if (currentPathRef.current === "/" && normalizePath(window.location.pathname) !== "/") saveHome();
      lockedRef.current = true;
      pendingRef.current = normalizePath(window.location.pathname);
      armCoverDeadline();
      pendingHashRef.current = "";
      timelineRef.current?.kill();
      setPhase("covered");
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(overlayRef.current, { visibility: "visible" });
        gsap.set(blocksRef.current, { scaleX: 1 });
        gsap.set(markRef.current, { opacity: 1 });
      }
    };
    window.addEventListener("popstate", pop);
    return () => {
      aliveRef.current = false;
      window.clearTimeout(transitionTimer.current);
      timelineRef.current?.kill();
      window.removeEventListener("popstate", pop);
      window.history.scrollRestoration = previous;
    };
  }, [saveHome, armCoverDeadline]);

  useEffect(() => {
    const previousPath = currentPathRef.current;
    currentPathRef.current = pathname;
    const requestedHash = pendingHashRef.current;
    const snapshot = pathname === "/" && !requestedHash ? homeReturnRef.current ?? readHomeReturn() : null;
    const catalogueSnapshot = pathname === "/campaigns" ? readTripsReturn() : null;
    const gallerySource = readGalleryReturn();
    const campaignSource = readCampaignReturn(previousPath);
    const sourceSnapshot = campaignSource?.href.split(/[?#]/)[0] === pathname ? campaignSource : null;
    const detailSnapshot = previousPath.endsWith("/gallery") && pathname !== "/" && pathname !== "/campaigns" && gallerySource?.href.split(/[?#]/)[0] === pathname ? gallerySource : null;
    const planSource = previousPath === "/plan" ? readPlanReturn() : null;
    const planSnapshot = planSource?.href.split(/[?#]/)[0] === pathname ? planSource : null;
    const tripSnapshot = requestedHash ? null : planSnapshot ?? catalogueSnapshot ?? detailSnapshot ?? (pathname !== "/" ? sourceSnapshot : null);
    const returning = Boolean(snapshot);
    if (pendingRef.current && pendingRef.current !== pathname) return;
    if (!lockedRef.current && !returning && !tripSnapshot) return;
    let cancelled = false;
    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focusSelector = snapshot?.selector ?? tripSnapshot?.selector;
    const finish = () => {
      if (cancelled || !aliveRef.current) return;
      window.clearTimeout(transitionTimer.current);
      gsap.set(overlayRef.current, { clearProps: "visibility" });
      setPhase("idle");
      lockedRef.current = false;
      pendingRef.current = null;
      pendingHashRef.current = "";
      if (returning) {
        if (focusSelector) restoreSourceFocus(focusSelector);
        clearHomeReturn();
        homeReturnRef.current = null;
      } else if (tripSnapshot) {
        if (focusSelector) restoreSourceFocus(focusSelector);
        if (catalogueSnapshot) clearTripsReturn();
        clearGalleryReturn();
        if (planSnapshot) clearPlanReturn();
      } else document.querySelector<HTMLElement>("[data-gpt-gallery] a, #gpt-campaign-title, #gpt_plan_heading, #gpt-trips-heading, #gpt-service-title")?.focus({ preventScroll: true });
    };
    const reveal = () => {
      if (cancelled) return;
      if (reduced) { finish(); return; }
      setPhase("reveal");
      timelineRef.current = gsap.timeline({ onComplete: finish })
        .to(markRef.current, { opacity: 0, duration: .1 }, 0)
        .set(blocksRef.current, { transformOrigin: "right center" }, .02)
        .to(blocksRef.current, { scaleX: 0, duration: .24, stagger: .009, ease: "power3.out" }, .02);
    };
    const ready = async () => {
      const started = performance.now();
      await waitForPageFonts(document.fonts);
      if (cancelled) return;
      if (tripSnapshot) {
        let previousHeight = -1;
        let stableSince = performance.now();
        const settleTrip = () => {
          if (cancelled) return;
          const now = performance.now();
          const height = document.documentElement.scrollHeight;
          if (height !== previousHeight) stableSince = now;
          previousHeight = height;
          const catalogueReturn = pathname === "/campaigns";
          const salesReturn = /^\/campaigns\/[^/]+$/.test(pathname);
          const prepared = catalogueReturn ? Boolean(document.querySelector('[data-trips-ready="true"]')) : reduced || !salesReturn || Boolean(document.querySelector('[data-motion-ready="true"]'));
          if ((prepared && now - stableSince >= 80) || now - started >= HOME_RETURN_WAIT_MS) {
            ScrollTrigger.sort(); ScrollTrigger.refresh();
            const anchor = focusSelector ? document.querySelector<HTMLElement>(focusSelector) : null;
            const anchorTop = anchor ? anchor.getBoundingClientRect().top + window.scrollY : undefined;
            window.scrollTo({ top: homeReturnTop(tripSnapshot, { width: window.innerWidth, height: window.innerHeight }, anchorTop), behavior: "instant" });
            ScrollTrigger.update(); raf = requestAnimationFrame(reveal);
          } else raf = requestAnimationFrame(settleTrip);
        };
        settleTrip();
        return;
      }
      if (!returning) {
        if (requestedHash) {
          let stableHeight = -1;
          let stableSince = performance.now();
          const settleAnchor = () => {
            if (cancelled) return;
            const height = document.documentElement.scrollHeight;
            if (height !== stableHeight) stableSince = performance.now();
            stableHeight = height;
            if ((homeLayoutReady(reduced) && performance.now() - stableSince >= 80) || performance.now() - started >= HOME_RETURN_WAIT_MS) {
              ScrollTrigger.sort(); ScrollTrigger.refresh();
              const anchor = document.getElementById(decodeURIComponent(requestedHash.slice(1)));
              anchor?.scrollIntoView({ block: "start", behavior: "instant" });
              ScrollTrigger.update();
              window.dispatchEvent(new Event("gpt:scroll-restored"));
              raf = requestAnimationFrame(reveal);
            } else raf = requestAnimationFrame(settleAnchor);
          };
          settleAnchor();
          return;
        }
        window.scrollTo({ top: 0, behavior: "instant" });
        const firstImage = document.querySelector<HTMLImageElement>("[data-gallery-tile] img");
        if (firstImage) await Promise.race([firstImage.decode().catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 350))]);
        reveal();
        return;
      }
      let previousHeight = -1;
      let stableSince = performance.now();
      const settle = () => {
        if (cancelled) return;
        const now = performance.now();
        const height = document.documentElement.scrollHeight;
        if (height !== previousHeight) stableSince = now;
        previousHeight = height;
        if ((homeLayoutReady(reduced, snapshot!.y) && now - stableSince >= 80) || now - started >= HOME_RETURN_WAIT_MS) {
          // Refresh once after all pin owners are ready, then restore while covered.
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          const target = focusSelector ? document.querySelector<HTMLElement>(focusSelector) : null;
          const anchorTop = target ? target.getBoundingClientRect().top + window.scrollY : undefined;
          const top = homeReturnTop(snapshot!, { width: window.innerWidth, height: window.innerHeight }, anchorTop);
          window.scrollTo({ top, behavior: "instant" });
          ScrollTrigger.update();
          window.dispatchEvent(new Event("gpt:scroll-restored"));
          // Give scroll-driven views one frame to synchronize beneath the cover.
          raf = requestAnimationFrame(reveal);
        } else raf = requestAnimationFrame(settle);
      };
      settle();
    };
    void ready();
    return () => { cancelled = true; cancelAnimationFrame(raf); };
  }, [pathname]);

  const value = useMemo(() => ({ navigate, transitioning: phase !== "idle" }), [navigate, phase]);
  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div ref={overlayRef} className={styles.pageTransition} data-phase={phase} data-page-transition aria-hidden="true">
        <div className={styles.transitionBlocks}>
          {Array.from({ length: 12 }, (_, index) => <span ref={(node) => { blocksRef.current[index] = node; }} key={index} />)}
        </div>
        <div ref={markRef} className={styles.transitionMark}>
          <img src="/brand/gpt_mark_white.png" alt="" width="512" height="529" />
          <span>Top Nomads</span>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
