"use client";

import { useEffect, useRef } from "react";
import Hero from "@/components/gpt_Hero";
import { createHeroDestructionRenderer } from "@/components/gpt_heroDestructionWebGL";

const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max);

export default function HeroAfricaExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const destructionCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const heroLayer = heroLayerRef.current;
    const film = filmRef.current;
    const copy = copyRef.current;
    const video = videoRef.current;
    const destructionCanvas = destructionCanvasRef.current;
    if (!track || !heroLayer || !film || !copy || !video || !destructionCanvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobileQuery = window.matchMedia("(max-width: 780px)");
    let viewportWidth = window.innerWidth;
    video.muted = true;
    const copyLines = copy.querySelectorAll<HTMLElement>(
      ".gpt-africa-copy h2, .gpt-africa-copy p > span, .gpt-africa-copy p > strong",
    );
    if (reduceMotion) {
      copy.style.opacity = "1";
      copyLines.forEach((line) => {
        line.style.opacity = "1";
        line.style.transform = "none";
      });
      return;
    }

    track.dataset.motion = "on";
    const destruction = createHeroDestructionRenderer(destructionCanvas, "#f6f3ed", { continuous: false });
    let target = 0;
    let current = 0;
    let frame = 0;
    let inView = true;

    const render = () => {
      current = mobileQuery.matches ? target : current + (target - current) * 0.075;
      const reveal = clamp((current - 0.03) / 0.37);
      const settle = clamp((current - 0.38) / 0.14);
      const creditProgress = clamp((current - 0.55) / 0.43);
      destruction.setProgress(reveal * 1.1);
      const heroOpacity = 1 - clamp((reveal - 0.88) / 0.12);
      heroLayer.style.opacity = String(heroOpacity);
      destructionCanvas.style.opacity = String(1 - settle);
      // Africa is a full-bleed film chapter. The hero destruction
      // reveals it, but the film itself never shrinks into a framed
      // cream card or exposes a border around the moving image.
      film.style.transform = "translate3d(-50%, -50%, 0) scale(1)";
      film.style.borderRadius = "0";

      const copyOpacity = clamp(creditProgress / 0.08) * (1 - clamp((creditProgress - 0.9) / 0.1));
      const copyY = 72 - creditProgress * 164;
      copy.style.opacity = String(copyOpacity);
      copy.style.transform = `translate3d(-50%, ${copyY * heroLayer.clientHeight / 100}px, 0)`;
      copyLines.forEach((line, index) => {
        const lineProgress = clamp((creditProgress - (0.035 + index * 0.035)) / 0.12);
        line.style.opacity = String(lineProgress);
        line.style.transform = `translate3d(0, ${(1 - lineProgress) * 1.1}em, 0)`;
      });

      if (inView && !document.hidden && Math.abs(target - current) > 0.001) {
        frame = requestAnimationFrame(render);
      } else {
        frame = 0;
      }
    };

    const updateTarget = () => {
      if (document.hidden || !inView) return;
      const rect = track.getBoundingClientRect();
      const range = Math.max(track.offsetHeight - heroLayer.clientHeight, 1);
      target = clamp(-rect.top / range);
      if (!frame) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      if (mobileQuery.matches && window.innerWidth === viewportWidth) return;
      viewportWidth = window.innerWidth;
      destruction.resize();
      updateTarget();
    };
    const visibility = () => {
      if (document.hidden || !inView) {
        video.pause();
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        void video.play().catch(() => undefined);
        updateTarget();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        visibility();
      },
      { threshold: 0.08 },
    );

    // Re-evaluate the media sources when crossing the phone breakpoint.
    const switchFilm = () => {
      const time = video.currentTime;
      video.load();
      video.currentTime = time;
      visibility();
    };
    mobileQuery.addEventListener("change", switchFilm);
    observer.observe(track);
    // Deep reloads start at their real progress, not a replay from the hero.
    const initialRect = track.getBoundingClientRect();
    target = current = clamp(-initialRect.top / Math.max(track.offsetHeight - heroLayer.clientHeight, 1));
    render();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      observer.disconnect();
      mobileQuery.removeEventListener("change", switchFilm);

      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      if (frame) cancelAnimationFrame(frame);
      video.pause();
      delete track.dataset.motion;
      heroLayer.style.opacity = "";
      destructionCanvas.style.opacity = "";
      destruction.destroy();
      film.style.transform = "";
      film.style.borderRadius = "";
      copy.style.opacity = "";
      copy.style.transform = "";
      copyLines.forEach((line) => {
        line.style.opacity = "";
        line.style.transform = "";
      });
    };
  }, []);

  return (
    <>
      <section
        id="africa"
        ref={trackRef}
        className="gpt-handoff-track"
        aria-labelledby="gpt-africa-title"
      >
        <div className="gpt-handoff-sticky">
          <div ref={filmRef} className="gpt-africa-film-stage">
            <video
              ref={videoRef}
              className="gpt-handoff-video"
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/africa-3284.webp"
              aria-hidden="true"
              tabIndex={-1}
            >
              <source media="(max-width: 780px)" src="/video/africa-3289.mp4" type="video/mp4" />
              <source src="/video/africa-3284.mp4" type="video/mp4" />
            </video>
            <div className="gpt-africa-copy-fade" aria-hidden="true" />
            <div ref={copyRef} className="gpt-africa-copy">
              <h2 id="gpt-africa-title">Our deepest ground.</h2>
              <p>
                <span>Africa is where our</span>{" "}
                <strong>network runs deepest.</strong>{" "}
                <span>Trusted people stay close</span>{" "}
                <span>to every journey.</span>{" "}
                <span>Plans, changes and details</span>{" "}
                <span>handled with <strong>local judgement.</strong></span>{" "}
                <strong>Support stays within reach</strong>{" "}
                <span>while you&apos;re there.</span>
              </p>
            </div>
          </div>
          <canvas ref={destructionCanvasRef} className="gpt-hero-destruction-canvas" aria-hidden="true" />
          <div ref={heroLayerRef} className="gpt-handoff-hero-layer">
            <Hero />
          </div>
        </div>
      </section>
    </>
  );
}
