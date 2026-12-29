"use client";
import { CompactNavMenu } from "./gpt_PersistentNavigation";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import type { Campaign, CampaignGalleryImage } from "@/data/gpt_campaigns";
import { usePageTransition } from "./gpt_PageTransitionProvider";
import CampaignGlyph from "./gpt_CampaignGlyph";
import { GALLERY_DRAG_THRESHOLD, galleryBounds, viewerRect } from "./gpt_campaignInteraction";
import styles from "./gpt_CampaignExperience.module.css";
import { readGalleryReturn } from "./gpt_trips/gpt_tripsReturn";

type Point = { x: number; y: number };
type Viewer = { image: CampaignGalleryImage; rect: DOMRect; animate: boolean };
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function CampaignGallery({ campaign }: { campaign: Campaign }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const dimmerRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pointer = useRef({ id: -1, down: false, dragged: false, originX: 0, originY: 0, x: 0, y: 0, time: 0 });
  const current = useRef<Point>({ x: 0, y: 0 });
  const target = useRef<Point>({ x: 0, y: 0 });
  const velocity = useRef<Point>({ x: 0, y: 0 });
  const frame = useRef(0);
  const reducedRef = useRef(false);
  const viewerRef = useRef<Viewer | null>(null);
  const closingRef = useRef(false);
  const motionRef = useRef<gsap.core.Timeline | null>(null);
  const aliveRef = useRef(true);
  const [dragging, setDragging] = useState(false);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [backHref, setBackHref] = useState("/campaigns");
  const { navigate, transitioning } = usePageTransition();

  const runCanvas = useCallback(() => {
    if (frame.current || reducedRef.current || viewerRef.current || document.hidden) return;
    const tick = () => {
      frame.current = 0;
      if (!aliveRef.current || reducedRef.current || viewerRef.current || document.hidden) return;
      const dx = target.current.x - current.current.x;
      const dy = target.current.y - current.current.y;
      current.current.x += dx * 0.11;
      current.current.y += dy * 0.11;
      if (canvasRef.current) canvasRef.current.style.transform = "translate3d(" + current.current.x + "px," + current.current.y + "px,0)";
      if (Math.abs(dx) + Math.abs(dy) > 0.12) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const closeViewer = useCallback((instant = false) => {
    const selected = viewerRef.current;
    if (!selected || closingRef.current) return;
    closingRef.current = true;
    motionRef.current?.kill();
    const finish = () => {
      if (!aliveRef.current) return;
      viewerRef.current = null;
      closingRef.current = false;
      setViewer(null);
      requestAnimationFrame(() => {
        tileRefs.current[selected.image.id]?.focus({ preventScroll: true });
        runCanvas();
      });
    };
    const source = tileRefs.current[selected.image.id];
    if (instant || reducedRef.current || !selected.animate || !source || !imageRef.current) { finish(); return; }
    const rect = source.getBoundingClientRect();
    motionRef.current = gsap.timeline({ onComplete: finish })
      .to(captionRef.current, { y: 12, opacity: 0, duration: 0.18, ease: "power3.out" }, 0)
      .to(imageRef.current, { x: rect.left, y: rect.top, scale: rect.width / selected.rect.width, duration: 0.7, ease: "power3.inOut" }, 0)
      .to(dimmerRef.current, { opacity: 0, duration: 0.45, ease: "power2.out" }, 0.25);
  }, [runCanvas]);

  useEffect(() => {
    aliveRef.current = true;
    const source = readGalleryReturn();
    setBackHref(source?.galleryPath === window.location.pathname ? source.href : "/campaigns");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      reducedRef.current = query.matches;
      setReduced(query.matches);
      if (query.matches) {
        motionRef.current?.progress(1);
        pointer.current.dragged = false;
        cancelAnimationFrame(frame.current);
        frame.current = 0;
        target.current = current.current = { x: 0, y: 0 };
        if (canvasRef.current) canvasRef.current.style.transform = "none";
      }
    };
    change();
    query.addEventListener("change", change);
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame.current); frame.current = 0; }
      else runCanvas();
    };
    const resize = () => {
      target.current = galleryBounds(target.current.x, target.current.y, window.innerWidth, window.innerHeight, campaign.gallery.length);
      const selected = viewerRef.current;
      if (selected && !closingRef.current && imageRef.current) {
        const fit = viewerRect(selected.image.aspectRatio, window.innerWidth, window.innerHeight);
        gsap.to(imageRef.current, { x: fit.left, y: fit.top, scale: fit.width / selected.rect.width, duration: reducedRef.current ? 0 : 0.2, ease: "power3.out", overwrite: "auto" });
      } else runCanvas();
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("resize", resize);
    setReady(true);
    return () => {
      aliveRef.current = false;
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      motionRef.current?.kill();
      query.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("resize", resize);
    };
  }, [runCanvas, campaign.gallery.length]);

  useIsoLayoutEffect(() => {
    if (!viewer || !imageRef.current || !dimmerRef.current) return;
    viewerRef.current = viewer;
    closingRef.current = false;
    const fit = viewerRect(viewer.image.aspectRatio, window.innerWidth, window.innerHeight);
    const source = viewer.rect;
    const animated = viewer.animate && !reducedRef.current;
    gsap.set(imageRef.current, { x: animated ? source.left : fit.left, y: animated ? source.top : fit.top, scale: animated ? 1 : fit.width / source.width });
    gsap.set(dimmerRef.current, { opacity: animated ? 0 : 1 });
    gsap.set(captionRef.current, { y: animated ? 24 : 0, opacity: animated ? 0 : 1 });
    closeRef.current?.focus({ preventScroll: true });
    if (animated) {
      motionRef.current = gsap.timeline()
        .to(dimmerRef.current, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
        .to(imageRef.current, { x: fit.left, y: fit.top, scale: fit.width / source.width, duration: 0.9, ease: "power3.inOut" }, 0)
        .to(captionRef.current, { y: 0, opacity: 1, duration: 0.6, ease: "power4.out" }, 0.35);
    }
    return () => { motionRef.current?.kill(); };
  }, [viewer]);

  useEffect(() => {
    if (!viewer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeViewer(); }
      if (event.key === "Tab") { event.preventDefault(); closeRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer, closeViewer]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (viewerRef.current || reducedRef.current || !event.isPrimary || event.button !== 0 || pointer.current.down) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    target.current = { ...current.current };
    pointer.current = { id: event.pointerId, down: true, dragged: false, originX: event.clientX, originY: event.clientY, x: event.clientX, y: event.clientY, time: performance.now() };
    velocity.current = { x: 0, y: 0 };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = pointer.current;
    if (!state.down || state.id !== event.pointerId || viewerRef.current) return;
    const now = performance.now();
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.dragged && Math.hypot(event.clientX - state.originX, event.clientY - state.originY) >= GALLERY_DRAG_THRESHOLD) {
      state.dragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    if (state.dragged) {
      const elapsed = Math.max(8, now - state.time);
      velocity.current = { x: Math.max(-1.5, Math.min(1.5, dx / elapsed)), y: Math.max(-1.5, Math.min(1.5, dy / elapsed)) };
      target.current = galleryBounds(target.current.x + dx, target.current.y + dy, window.innerWidth, window.innerHeight, campaign.gallery.length);
      runCanvas();
    }
    state.x = event.clientX;
    state.y = event.clientY;
    state.time = now;
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const state = pointer.current;
    if (!state.down || state.id !== event.pointerId) return;
    state.down = false;
    setDragging(false);
    if (state.dragged && performance.now() - state.time < 100) {
      target.current = galleryBounds(target.current.x + velocity.current.x * 90, target.current.y + velocity.current.y * 90, window.innerWidth, window.innerHeight, campaign.gallery.length);
      runCanvas();
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function openTile(image: CampaignGalleryImage, keyboard: boolean) {
    if (pointer.current.dragged && !keyboard) return;
    const tile = tileRefs.current[image.id];
    if (!tile || viewerRef.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const selection = { image, rect: tile.getBoundingClientRect(), animate: !keyboard };
    viewerRef.current = selection;
    setViewer(selection);
  }

  const illustrative = campaign.gallery.some((image) => image.illustrative);

  return (
    <main className={styles.gallery} data-gpt-gallery data-ready={ready ? "true" : undefined} aria-label={campaign.title + " campaign gallery"}>
      <header className={styles.galleryHeader} inert={Boolean(viewer)} data-gpt-nav-access>
        <a className={styles.galleryBack} href={backHref} aria-disabled={transitioning || undefined} onClick={(event) => {
          if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigate(backHref);
        }}><CampaignGlyph name="arrow" /> Back</a>
        <div className={styles.galleryIdentity}><span>Campaign gallery</span><strong>{campaign.title}</strong></div><div className="gpt-gallery-access"><a href="/" className="gpt-brand" aria-label="Top Nomads home"><img src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width="220" height="90"/></a><CompactNavMenu/></div>
      </header>

      <div className={styles.gallerySurface + (reduced ? " " + styles.staticSurface : "")} data-gallery-surface
        data-dragging={dragging ? "true" : undefined} inert={Boolean(viewer)}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
        onPointerCancel={(event) => {
          pointer.current.down = false;
          setDragging(false);
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        }}>
        <div className={styles.galleryCanvas} ref={canvasRef} data-gallery-canvas data-multiple={campaign.gallery.length > 1 ? "true" : undefined}>
          {campaign.gallery.map((image, index) => (
            <button className={styles.galleryTile} type="button" data-gallery-tile data-expanded={viewer?.image.id === image.id ? "true" : undefined}
              style={{ "--image-ratio": image.aspectRatio, "--tile-offset": index - (campaign.gallery.length - 1) / 2, "--tile-rise": index % 2 ? "4svh" : "-4svh" } as CSSProperties} aria-label={"Inspect " + image.title}
              ref={(node) => { tileRefs.current[image.id] = node; }}
              onFocus={() => {
                if (reducedRef.current || campaign.gallery.length < 2) return;
                const spacing = window.innerWidth * (window.innerWidth <= 700 ? .68 : .36);
                target.current = { x: -(index - (campaign.gallery.length - 1) / 2) * spacing, y: 0 };
                runCanvas();
              }}
              onClick={(event) => openTile(image, event.detail === 0)} key={image.id}>
              <img src={image.src} alt={image.alt} draggable="false" decoding="async" />
            </button>
          ))}
        </div>
        {!reduced && <p className={styles.galleryCue}>Drag to explore. Select to inspect.</p>}
      </div>
      <p className={styles.galleryProvenance}>{illustrative ? "Includes AI-generated destination imagery. Not trip documentation or confirmed itinerary stops." : "Destination imagery"}</p>

      {viewer && <div className={styles.viewer} role="dialog" aria-modal="true" aria-labelledby="gpt-gallery-viewer-title" data-gallery-viewer>
        <div className={styles.viewerDimmer} ref={dimmerRef} onClick={() => closeViewer()} aria-hidden="true" />
        <div ref={imageRef} className={styles.viewerImage} style={{ width: viewer.rect.width, height: viewer.rect.height }} data-viewer-image>
          <img src={viewer.image.src} alt={viewer.image.alt} />
        </div>
        <button ref={closeRef} className={styles.viewerClose} type="button" onClick={() => closeViewer()}>Close <CampaignGlyph name="close" /></button>
        <div className={styles.viewerCaption} ref={captionRef}>
          <h2 id="gpt-gallery-viewer-title">{viewer.image.title}</h2>
          {viewer.image.illustrative && <p>AI-generated destination imagery</p>}
        </div>
      </div>}
    </main>
  );
}
