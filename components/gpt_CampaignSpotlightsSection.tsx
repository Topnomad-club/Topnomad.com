"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAMPAIGNS as ALL_CAMPAIGNS } from "@/data/gpt_campaigns";
const CAMPAIGNS = ALL_CAMPAIGNS.filter(campaign => ["zanzibar", "egypt", "morocco"].includes(campaign.slug));
import { mobileCampaignImages } from "@/data/gpt_mobileCampaignImages";
import { usePageTransition } from "./gpt_PageTransitionProvider";
import CampaignGlyph from "./gpt_CampaignGlyph";
import { CAMPAIGN_INTERVAL, campaignCanAutoplay, classifySwipe, readCampaignSession, wrapCampaign, writeCampaignSession } from "./gpt_campaignInteraction";
import { changeCampaign, connectCampaignPassage, CURVE_OPEN, enterCampaign } from "./gpt_campaignPortalMotion";
import styles from "./gpt_CampaignExperience.module.css";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const CONTROL_ATTRIBUTES = { type: "button", autoComplete: "off" } as const;

export default function CampaignSpotlightsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const nextEdgeRef = useRef<HTMLButtonElement>(null);
  const slidesRef = useRef<(HTMLElement | null)[]>([]);
  const masksRef = useRef<(SVGPathElement | null)[]>([]);
  const activeRef = useRef(0);
  const reducedRef = useRef(false);
  const visibleRef = useRef(false);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const manualPauseRef = useRef(false);
  const explicitPlayRef = useRef(false);
  const busyRef = useRef(false);
  const lastChangeRef = useRef(0);
  const selectRef = useRef<(index: number, manual?: boolean, instant?: boolean) => void>(() => {});
  const swapRef = useRef<gsap.core.Timeline | null>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const swipeClickUntilRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const { navigate, transitioning } = usePageTransition();
  const next = CAMPAIGNS[wrapCampaign(activeIndex + 1, CAMPAIGNS.length)];

  const pause = useCallback(() => {
    manualPauseRef.current = true;
    explicitPlayRef.current = false;
    setPaused(true);
  }, []);

  const selectCampaign = useCallback((index: number, manual = true, instant = false) => {
    if (manual) pause();
    const to = wrapCampaign(index, CAMPAIGNS.length);
    if (busyRef.current || to === activeRef.current || transitioning) return;
    const from = activeRef.current;
    const outgoing = slidesRef.current[from];
    const incoming = slidesRef.current[to];
    const mask = masksRef.current[to];
    const commit = () => {
      activeRef.current = to;
      setActiveIndex(to);
      writeCampaignSession("gpt-active-campaign-slug", CAMPAIGNS[to].slug);
      busyRef.current = false;
      setBusy(false);
      if (manual) setAnnouncement(CAMPAIGNS[to].title);
    };
    lastChangeRef.current = performance.now();
    if (instant || reducedRef.current || !outgoing || !incoming || !mask) { commit(); return; }
    busyRef.current = true;
    setBusy(true);
    swapRef.current = changeCampaign(outgoing, incoming, mask, to === wrapCampaign(from - 1, CAMPAIGNS.length) ? -1 : 1, commit, nextEdgeRef.current);
  }, [pause, transitioning]);
  selectRef.current = selectCampaign;

  useIsoLayoutEffect(() => {
    const stored = readCampaignSession("gpt-active-campaign-slug");
    const storedIndex = CAMPAIGNS.findIndex((entry) => entry.slug === stored);
    if (storedIndex >= 0) {
      activeRef.current = storedIndex;
      setActiveIndex(storedIndex);
    }
    if (readCampaignSession("gpt-home-scroll-y")) pause();
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedRef.current = query.matches;
      setReduced(query.matches);
      if (query.matches) swapRef.current?.progress(1);
    };
    update();
    query.addEventListener("change", update);
    setEnhanced(true);
    return () => {
      query.removeEventListener("change", update);
      swapRef.current?.kill();
    };
  }, [pause]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !enhanced) return;
    let frame = 0;
    let refreshTimer = 0;
    const fit = () => {
      frame = 0;
      if (window.innerWidth <= 700) { root.style.removeProperty("--portal-photo-height"); return; }
      const media = root.querySelector<HTMLElement>("[data-active=true] [data-media-frame]");
      if (!media) return;
      const photoHeight = media.offsetHeight;
      const overhead = root.offsetHeight - photoHeight;
      const available = Math.max(180, Math.floor(window.innerHeight - overhead - 3));
      if (Math.abs(photoHeight - available) > 1) {
        root.style.setProperty("--portal-photo-height", available + "px");
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 100);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(fit); };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener("resize", schedule);
    fit();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.clearTimeout(refreshTimer); window.removeEventListener("resize", schedule); };
  }, [enhanced]);

  useEffect(() => {
    const link = rootRef.current?.querySelector("#gpt-campaign-all-trips");
    if (!link || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      link.setAttribute("data-cue", "entered");
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(link);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const preview = nextEdgeRef.current;
    let cancelled = false;
    let entered = false;
    let entryContext: gsap.Context | undefined;
    let disconnectPassage: (() => void) | undefined;
    void document.fonts.ready.then(() => {
      if (!cancelled) disconnectPassage = connectCampaignPassage(root);
    });
    const returning = Boolean(readCampaignSession("gpt-home-scroll-y"));
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting && entry.intersectionRatio > 0.2;
      if (!visibleRef.current) return;
      lastChangeRef.current = performance.now();
      if (entered) return;
      entered = true;
      root.dataset.entered = "true";
      if (returning || reducedRef.current) return;
      void document.fonts.ready.then(() => {
        if (cancelled || reducedRef.current) return;
        const slide = slidesRef.current[activeRef.current];
        if (slide) entryContext = enterCampaign(root, slide);
        lastChangeRef.current = performance.now() + 1100;
      });
    }, { threshold: [0, 0.2, 0.45] });
    observer.observe(root);

    const timer = window.setInterval(() => {
      if (campaignCanAutoplay({ documentVisible: !document.hidden, visible: visibleRef.current,
        reduced: reducedRef.current, paused: manualPauseRef.current, hovered: hoverRef.current,
        focused: focusRef.current, explicitPlay: explicitPlayRef.current,
        chooserOpen: false, busy: busyRef.current || Boolean(swipeRef.current) })
        && performance.now() - lastChangeRef.current >= CAMPAIGN_INTERVAL) {
        selectRef.current(activeRef.current + 1, false);
      }
    }, 150);
    return () => {
      cancelled = true;
      observer.disconnect();
      window.clearInterval(timer);
      entryContext?.revert();
      disconnectPassage?.();
      if (preview) gsap.killTweensOf(preview.querySelectorAll("img, span"));
    };
  }, []);

  function follow(event: MouseEvent<HTMLAnchorElement>, href: string, slug: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (busyRef.current || transitioning) return;
    pause();
    writeCampaignSession("gpt-active-campaign-slug", slug);
    navigate(href, "#" + event.currentTarget.id);
  }

  function beginSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) { swipeRef.current = null; return; }
    if (!enhanced || busyRef.current || transitioning || event.pointerType === "mouse" || !window.matchMedia("(max-width: 700px)").matches) return;
    swipeRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (!start.horizontal && dy > 10 && dy > dx) { swipeRef.current = null; return; }
    if (!start.horizontal && dx > 10 && dx > dy * 1.35) {
      start.horizontal = true;
      pause();
      // Capture only a horizontal drag. Capturing on pointerdown would retarget
      // ordinary taps away from the trip links and next-preview button.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (start.horizontal) swipeClickUntilRef.current = performance.now() + 400;
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    lastChangeRef.current = performance.now();
    const direction = classifySwipe(event.clientX - start.x, event.clientY - start.y);
    if (start.horizontal || direction) swipeClickUntilRef.current = performance.now() + 400;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (direction) selectCampaign(activeRef.current + direction);
  }

  return (
    <section
      id="campaign-spotlights"
      className={styles.portal}
      ref={rootRef}
      aria-labelledby="gpt-campaign-section-title"
      aria-roledescription={enhanced ? "carousel" : undefined}
      data-enhanced={enhanced ? "true" : undefined}
      data-campaign={CAMPAIGNS[activeIndex].slug}
      data-swapping={busy ? "true" : undefined}
      onPointerLeave={() => { hoverRef.current = false; lastChangeRef.current = performance.now(); }}
      onFocus={() => { focusRef.current = true; explicitPlayRef.current = false; }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          focusRef.current = false;
          explicitPlayRef.current = false;
          lastChangeRef.current = performance.now();
        }
      }}
    >
      <div className={styles.portalInner} data-portal-surface data-chapter-content>
        <header className={styles.portalHeader} data-portal-header>
          <h2 id="gpt-campaign-section-title">Campaign Spotlights</h2>
          <a className={styles.collectionLink} id="gpt-campaign-all-trips" href="/campaigns" onClick={(event) => follow(event, "/campaigns", CAMPAIGNS[activeIndex].slug)}>View all trips <CampaignGlyph name="arrow" /></a>
        </header>

        <div className={styles.stage} data-portal-stage onPointerDown={beginSwipe} onPointerMove={moveSwipe} onPointerUp={endSwipe}
          onPointerCancel={() => { swipeRef.current = null; }} onLostPointerCapture={event => {
            if (event.target === event.currentTarget) swipeRef.current = null;
          }}
          onClickCapture={event => {
            if (performance.now() < swipeClickUntilRef.current) { event.preventDefault(); event.stopPropagation(); }
          }}>
          <svg className={styles.maskDefinitions} aria-hidden="true" focusable="false"><defs>
            <clipPath id="gpt-campaign-window-edge" clipPathUnits="objectBoundingBox">
              <path d="M.012,0 H.982 Q1,0 .999,.04 L.982,.96 Q.981,1 .966,1 H.012 Q0,1 0,.96 V.04 Q0,0 .012,0 Z" />
            </clipPath>
            <clipPath id="gpt-campaign-peek-edge" clipPathUnits="objectBoundingBox">
              <path d="M.14,0 H.86 Q1,0 .995,.045 L.875,.955 Q.87,1 .73,1 H.03 Q0,1 .005,.955 L.125,.045 Q.13,0 .14,0 Z" />
            </clipPath>
          </defs></svg>
          <div className={styles.slides} aria-live="off"
            onPointerEnter={(event) => { if (event.pointerType !== "touch") hoverRef.current = true; }}
            onPointerLeave={() => { hoverRef.current = false; lastChangeRef.current = performance.now(); }}>
            {CAMPAIGNS.map((entry, index) => (
              <article key={entry.slug} className={styles.slide} data-active={index === activeIndex ? "true" : undefined}
                data-slide={entry.slug} ref={(node) => { slidesRef.current[index] = node; }}
                aria-hidden={enhanced && index !== activeIndex ? true : undefined}
                inert={enhanced && (index !== activeIndex || busy) ? true : undefined}
                aria-labelledby={"gpt-campaign-heading-" + entry.slug}>
                <a className={styles.mainMedia} data-media-frame id={"gpt-campaign-frame-" + entry.slug}
                  href={entry.detailsHref ?? "/campaigns/" + entry.slug}
                  aria-label={entry.slug === "china" ? "View China services" : "View " + entry.title + " trip"}
                  draggable={false} onClick={(event) => follow(event, entry.detailsHref ?? "/campaigns/" + entry.slug, entry.slug)}>
                  <div className={styles.photoClip} style={{ clipPath: "url(#gpt-campaign-window-edge)" }}>
                  <div className={styles.curveReveal} data-cover-clip>
                    <div className={styles.photograph} data-cover-image>
                      <picture>
                      <source media="(max-width: 700px)" srcSet={mobileCampaignImages[entry.slug]?.spotlight} sizes="calc(100vw - 69px)" />
                      <img src={entry.coverImage} srcSet={entry.coverSrcSet} sizes="(max-width: 700px) calc(100vw - 69px), 76vw"
                        alt={entry.coverAlt} loading="lazy" decoding="async"
                        style={{ objectPosition: entry.coverPosition }} draggable="false" />
                      </picture>
                    </div>
                    <div className={styles.softFade} />
                  </div>
                  </div>
                  <h3 id={"gpt-campaign-heading-" + entry.slug} className={styles.campaignTitle} aria-label={entry.title}>
                    {entry.titleLines.map((line) => <span className={styles.titleMask} aria-hidden="true" key={line}>
                      <span className={styles.titleLine} data-title-line>{line.split(" ").map((word, wordIndex) =>
                        <Fragment key={wordIndex}>{wordIndex > 0 ? " " : null}<span className={styles.titleWord}>{Array.from(word).map((char, i) =>
                          <span className={styles.titleChar} data-title-char key={i}>{char}</span>
                        )}</span></Fragment>
                      )}</span>
                    </span>)}
                  </h3>
                </a>
                <div className={styles.caption}>
                  <div className={styles.copyMask}><p className={styles.promise} data-copy-rise>{entry.statement}</p></div>
                  {entry.dateLabel && <div className={styles.copyMask}><p className={styles.date} data-copy-rise>{entry.dateLabel}</p></div>}
                  <div className={styles.copyMask}><p className={styles.description} data-copy-rise>{entry.summary}</p></div>
                  <div className={styles.copyMask}>
                    <div className={styles.actions} data-copy-rise>
                      {entry.detailsHref && <a id={"gpt-view-trip-" + entry.slug} className={styles.primaryAction}
                        href={entry.detailsHref} onClick={(event) => follow(event, entry.detailsHref!, entry.slug)}>
                        {entry.slug === "china" ? "View China services" : "View trip"} <CampaignGlyph name="arrow" />
                      </a>}
                    </div>
                  </div>
                </div>
                <svg className={styles.maskDefinitions} aria-hidden="true" focusable="false">
                  <defs><clipPath id={"gpt-campaign-curve-" + entry.slug} clipPathUnits="objectBoundingBox">
                    <path ref={(node) => { masksRef.current[index] = node; }} d={CURVE_OPEN} />
                  </clipPath></defs>
                </svg>
              </article>
            ))}
          </div>

          <button ref={nextEdgeRef} className={styles.nextEdge} {...CONTROL_ATTRIBUTES} disabled={busy || transitioning}
            style={{ clipPath: "url(#gpt-campaign-peek-edge)" }}
            aria-label={"Next campaign: " + next.title} onClick={(event) => selectCampaign(activeIndex + 1, true, event.detail === 0)}>
            <picture>
              <source media="(max-width: 700px)" srcSet={mobileCampaignImages[next.slug]?.preview} sizes="44px" />
              <img src={next.coverImage} srcSet={next.coverSrcSet} sizes="160px" alt="" style={{ objectPosition: next.coverPosition }} loading="lazy" draggable="false" />
            </picture>
            <span key={next.slug}><span className={styles.nextTitle}>{next.title}</span><CampaignGlyph name="arrow" /></span>
          </button>

        </div>
          <p className={styles.swipeHint}>Swipe to explore</p>
          <div className={styles.controls} role="group" aria-label="Campaign navigation">
            <button {...CONTROL_ATTRIBUTES} aria-label="Previous campaign" disabled={busy || transitioning}
              onClick={(event) => selectCampaign(activeIndex - 1, true, event.detail === 0)}><span className={styles.reverseArrow}><CampaignGlyph name="arrow" /></span></button>
            {!reduced && <button {...CONTROL_ATTRIBUTES} disabled={transitioning} className={styles.pauseButton} aria-label={paused ? "Play campaign slideshow" : "Pause campaign slideshow"}
              aria-pressed={paused} onClick={() => {
                if (manualPauseRef.current) {
                  manualPauseRef.current = false;
                  explicitPlayRef.current = true;
                  setPaused(false);
                  lastChangeRef.current = performance.now();
                }
                else pause();
              }}><CampaignGlyph name={paused ? "play" : "pause"} /></button>}
            <button type="button" aria-label="Next campaign" disabled={busy || transitioning}
              onClick={(event) => selectCampaign(activeIndex + 1, true, event.detail === 0)}><CampaignGlyph name="arrow" /></button>
          </div>
        <p className={styles.announcement} aria-live="polite" aria-atomic="true">{announcement}</p>
      </div>
    </section>
  );
}
