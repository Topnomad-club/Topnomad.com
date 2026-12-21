"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gptBlogPosts } from "@/data/gpt_blogPosts";
import { BLOG_INTERVAL_MS, BLOG_MOVE_MS, blogCanAutoplay, blogStep } from "./gpt_blogInteraction";
import styles from "./gpt_BlogSection.module.css";

// Firefox otherwise restores a previous enabled/disabled state before React
// hydrates, overriding the identical disabled server/first-client snapshot.
const CONTROL_ATTRIBUTES = { type: "button", autoComplete: "off" } as const;

function ControlIcon({ kind }: { kind: "previous" | "next" }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d={kind === "previous" ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
  </svg>;
}

export default function BlogSection() {
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const command = useRef<(action: "previous" | "next") => void>(() => {});
  const [enhanced, setEnhanced] = useState(false);
  const [active, setActive] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!root || !viewport || !track) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let index = 0;
    let distance = 0;
    let ready = false;
    let visible = false;
    let hovered = false;
    let focused = false;
    let manualPause = false;
    let disposed = false;
    let animation: Animation | undefined;
    let timer = 0;
    let pointer: { x: number; y: number; id: number } | undefined;
    const position = (physical: number) => `translate3d(${-physical * distance}px, 0, 0)`;

    const syncTimer = () => {
      window.clearInterval(timer);
      if (blogCanAutoplay({ reduced: motion.matches, enhanced: ready, visible,
        documentVisible: !document.hidden, hovered, focused, paused: manualPause })) {
        timer = window.setInterval(() => move(1, false), BLOG_INTERVAL_MS);
      }
    };
    const settle = () => {
      if (!animation) return;
      track.style.transform = position(index);
      const previous = animation;
      animation = undefined;
      previous.cancel();
    };
    const move = (direction: 1 | -1, manual: boolean) => {
      if (!ready || animation || motion.matches) return;
      if (manual) {
        manualPause = true;
        syncTimer();
      }
      const step = blogStep(index, direction, gptBlogPosts.length);
      index = step.logical;
      setActive(index);
      if (manual) setAnnouncement(gptBlogPosts[index].title);
      track.style.transform = position(step.from);
      if (typeof track.animate !== "function") { track.style.transform = position(index); return; }
      animation = track.animate([
        { transform: position(step.from) }, { transform: position(step.to) },
      ], { duration: BLOG_MOVE_MS, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" });
      animation.onfinish = settle;
    };
    const measure = () => {
      settle();
      const first = track.querySelector<HTMLElement>("[data-blog-real]");
      const second = first?.nextElementSibling as HTMLElement | null;
      distance = first && second ? second.offsetLeft - first.offsetLeft : 0;
      ready = !motion.matches && distance > 0;
      setEnhanced(ready);
      if (ready) {
        viewport.scrollLeft = 0;
        track.style.transform = position(index);
      } else track.style.removeProperty("transform");
      syncTimer();
    };
    const onVisibility = () => { if (document.hidden) settle(); syncTimer(); };
    const onEnter = () => { if (finePointer.matches) { hovered = true; syncTimer(); } };
    const onLeave = () => { hovered = false; syncTimer(); };
    const onFocus = () => { focused = true; syncTimer(); };
    const onBlur = (event: FocusEvent) => {
      focused = root.contains(event.relatedTarget as Node | null);
      syncTimer();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !ready) return;
      pointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
      manualPause = true;
      syncTimer();
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      pointer = undefined;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) move(dx < 0 ? 1 : -1, true);
    };
    const onPointerCancel = () => { pointer = undefined; };
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      if (!visible) settle();
      syncTimer();
    }, { threshold: [0, .2] });
    intersection.observe(root);
    command.current = action => move(action === "next" ? 1 : -1, true);
    motion.addEventListener("change", measure);
    document.addEventListener("visibilitychange", onVisibility);
    root.addEventListener("mouseenter", onEnter);
    root.addEventListener("mouseleave", onLeave);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onBlur);
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    measure();

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = root.querySelectorAll("[data-blog-heading]");
        gsap.fromTo(heading, { yPercent: 105 }, { yPercent: 0, duration: .85, stagger: .1, ease: "power4.out",
          scrollTrigger: { trigger: root, start: "top 85%", once: true } });
      });
      return () => media.revert();
    }, root);
    void document.fonts.ready.then(() => { if (!disposed) { measure(); ScrollTrigger.refresh(); } });

    return () => {
      disposed = true;
      window.clearInterval(timer);
      settle();
      command.current = () => {};
      resize.disconnect(); intersection.disconnect(); context.revert();
      motion.removeEventListener("change", measure);
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("mouseenter", onEnter); root.removeEventListener("mouseleave", onLeave);
      root.removeEventListener("focusin", onFocus); root.removeEventListener("focusout", onBlur);
      viewport.removeEventListener("pointerdown", onPointerDown); viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
      track.style.removeProperty("transform");
    };
  }, []);

  return <section id="blog" ref={rootRef} className={styles.section} data-enhanced={enhanced ? "true" : "false"}
    aria-labelledby="gpt-blog-heading" aria-roledescription={enhanced ? "carousel" : undefined}>
    <div className={styles.inner}>
      <p className={styles.eyebrow}>From the Blog</p>
      <header className={styles.header}>
        <h2 id="gpt-blog-heading" className={styles.heading}>
          <span className={styles.mask}><span data-blog-heading>What we’re learning</span></span>{" "}
          <span className={styles.mask}><span data-blog-heading>on the ground.</span></span>
        </h2>
        <div className={styles.controls} role="group" aria-label="Blog preview controls">
          <button {...CONTROL_ATTRIBUTES} disabled={!enhanced} aria-label="Previous blog preview" aria-controls="gpt-blog-track"
            onClick={() => command.current("previous")}><ControlIcon kind="previous" /></button>
          <button {...CONTROL_ATTRIBUTES} disabled={!enhanced} aria-label="Next blog preview" aria-controls="gpt-blog-track"
            onClick={() => command.current("next")}><ControlIcon kind="next" /></button>
        </div>
      </header>
      <div className={styles.viewport} ref={viewportRef} tabIndex={enhanced ? -1 : 0} aria-label="Three journal previews">
        <div id="gpt-blog-track" className={styles.track} ref={trackRef} aria-live="off">
          {[...gptBlogPosts, ...gptBlogPosts.slice(0, 2)].map((post, index) => {
            const clone = index >= gptBlogPosts.length;
            return <article key={`${post.id}-${index}`} className={styles.slide}
              data-blog-real={clone ? undefined : "true"} data-blog-clone={clone ? "true" : undefined}
              aria-hidden={clone || (enhanced && index !== active) ? true : undefined} inert={clone ? true : undefined}
              aria-roledescription={enhanced ? "slide" : undefined} aria-label={`${index % gptBlogPosts.length + 1} of ${gptBlogPosts.length}`}>
              <div className={styles.photo}>
                <Image src={post.image} alt={clone ? "" : post.alt} width={1586} height={992} quality={78}
                  sizes="(max-width: 760px) 84vw, (max-width: 1100px) 47vw, 480px" draggable={false} />
              </div>
              <div className={styles.copy}>
                <h3>{post.title}</h3>
                <p className={styles.excerpt}>{post.body}</p>
                <p className={styles.meta}><span>{post.category}</span><span>{post.kind}</span></p>
              </div>
            </article>;
          })}
        </div>
      </div>
      <p className={styles.srOnly} role="status" aria-live="polite">{announcement}</p>
    </div>
  </section>;
}
