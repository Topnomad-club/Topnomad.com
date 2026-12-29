"use client";

import { useLayoutEffect, useRef } from "react";
import Hero from "@/components/gpt_Hero";
import { createHeroDestructionRenderer } from "@/components/gpt_heroDestructionWebGL";

const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max);

export default function HeroAfricaExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const destructionCanvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const heroLayer = heroLayerRef.current;
    const film = filmRef.current;
    const video = videoRef.current;
    const destructionCanvas = destructionCanvasRef.current;
    if (!track || !heroLayer || !film || !video || !destructionCanvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobileQuery = window.matchMedia("(max-width: 780px)");
    let isMobile = mobileQuery.matches;
    let viewportWidth = window.innerWidth;
    video.poster = isMobile
      ? "/images/gpt_africa_poster_mobile.webp"
      : "/images/gpt_africa_poster_desktop.webp";
    video.muted = true;
    // Poster remains visible while the browser prepares its first moving frame.
    const frameHost = video.parentElement!;
    const onPlaying = () => { frameHost.dataset.playing = "true"; };
    const onWaiting = () => { delete frameHost.dataset.playing; };
    video.addEventListener("playing", onPlaying);
    video.addEventListener("emptied", onWaiting);
    const clearVideoListeners = () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("emptied", onWaiting);
      delete frameHost.dataset.playing;
    };
    const changeSource = () => {
      if (isMobile === mobileQuery.matches) return;
      isMobile = mobileQuery.matches;
      const wasPlaying = !video.paused;
      video.poster = isMobile ? "/images/gpt_africa_poster_mobile.webp" : "/images/gpt_africa_poster_desktop.webp";
      // Video <source media> is selected on load, unlike a responsive picture.
      video.load();
      if (wasPlaying && !document.hidden) void video.play().catch(() => undefined);
    };
    mobileQuery.addEventListener("change", changeSource);
    if (reduceMotion) {
      return () => { mobileQuery.removeEventListener("change", changeSource); clearVideoListeners(); };
    }

    track.dataset.motion = "on";
    // Phone displays should not rasterize the entire scroll shader at 2x pixel density.
    // Allocate the renderer on the first reveal, not during initial page paint.
    let destruction: ReturnType<typeof createHeroDestructionRenderer> | undefined;
    let failedRenderer = false;
    let previousShader = -1;
    let previousOpacity = -1;
    let previousCanvasOpacity = -1;
    let target = 0;
    let current = 0;
    let frame = 0;
    let inView = true;
    let lastFrame = 0;
    let videoStarted = false;
    let trackTop = track.getBoundingClientRect().top + window.scrollY;
    let range = Math.max(track.offsetHeight - heroLayer.clientHeight, 1);
    const syncGeometry = () => {
      trackTop = track.getBoundingClientRect().top + window.scrollY;
      range = Math.max(track.offsetHeight - heroLayer.clientHeight, 1);
    };
    const syncPlayback = () => {
      const needed = inView && !document.hidden && target >= .08;
      if (needed && !videoStarted) {
        videoStarted = true;
        void video.play().catch(() => { videoStarted = false; });
      } else if (!needed && videoStarted) {
        video.pause();
        videoStarted = false;
      }
    };

    const render = (timestamp = performance.now()) => {
      const elapsed = lastFrame ? Math.min(timestamp - lastFrame, 48) : 16;
      lastFrame = timestamp;
      const delta = target - current;
      current = Math.abs(delta) < .001 ? target : current + delta * (1 - Math.exp(-elapsed / (isMobile ? 62 : 105)));
      const reveal = clamp((current - 0.03) / 0.37);
      const settle = clamp((current - 0.38) / 0.14);
      if (reveal > 0 && settle < 1 && !destruction && !failedRenderer) {
        try {
          destruction = createHeroDestructionRenderer(destructionCanvas, "#f6f3ed", { continuous: false, pixelRatioCap: isMobile ? 1 : 1.25 });
          failedRenderer = !destruction.isReady();
        } catch { failedRenderer = true; }
      }
      // Paint the shader only while its visible reveal progress changes.
      if (destruction && !failedRenderer && settle < 1 && Math.abs(reveal - previousShader) > .003) {
        destruction.setProgress(reveal * 1.1);
        previousShader = reveal;
      }
      const heroOpacity = failedRenderer ? 1 - reveal : 1 - clamp((reveal - 0.88) / 0.12);
      if (Math.abs(heroOpacity - previousOpacity) > .003 || heroOpacity === 0 || heroOpacity === 1) {
        heroLayer.style.opacity = String(heroOpacity); previousOpacity = heroOpacity;
      }
      const canvasOpacity = failedRenderer ? 0 : 1 - settle;
      if (Math.abs(canvasOpacity - previousCanvasOpacity) > .003 || canvasOpacity === 0 || canvasOpacity === 1) {
        destructionCanvas.style.opacity = String(canvasOpacity); previousCanvasOpacity = canvasOpacity;
      }
      // Layout, video frame and title remain fixed during the handoff.
      if (inView && !document.hidden && Math.abs(target - current) > .001) {
        frame = requestAnimationFrame(render);
      } else {
        frame = 0; lastFrame = 0;
      }
    };

    const updateTarget = () => {
      if (document.hidden || !inView) return;
      target = clamp((window.scrollY - trackTop) / range);
      syncPlayback();
      if (!frame) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      if (isMobile && window.innerWidth === viewportWidth) return;
      viewportWidth = window.innerWidth;
      syncGeometry();
      destruction?.resize();
      updateTarget();
    };
    const visibility = () => {
      if (document.hidden || !inView) {
        syncPlayback();
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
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

    observer.observe(track);
    const layoutObserver = new ResizeObserver(() => { syncGeometry(); updateTarget(); });
    layoutObserver.observe(track);
    // Deep reloads start at their real progress, not a replay from the hero.
    const initialRect = track.getBoundingClientRect();
    target = current = clamp(-initialRect.top / Math.max(track.offsetHeight - heroLayer.clientHeight, 1));
    render();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      observer.disconnect();
      layoutObserver.disconnect();
      clearVideoListeners();
      mobileQuery.removeEventListener("change", changeSource);
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      if (frame) cancelAnimationFrame(frame);
      video.pause();
      delete track.dataset.motion;
      heroLayer.style.opacity = "";
      destructionCanvas.style.opacity = "";
      destruction?.destroy();
      film.style.transform = "";
      film.style.borderRadius = "";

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
            <div className="gpt-africa-copy">
              <p className="gpt-africa-kicker">Our deepest ground.</p>
              <h2 id="gpt-africa-title">Africa is where our <strong>network runs deepest.</strong></h2>
              <p className="gpt-africa-description">Trusted people stay close to every journey. Plans, changes and details handled with local judgement. Support stays within reach while you&apos;re there.</p>
            </div>
            <div className="gpt-africa-video-frame">
            <video
              ref={videoRef}
              className="gpt-handoff-video"
              muted
              loop
              playsInline
              preload="none"
              poster="/images/gpt_africa_poster_desktop.webp"
              aria-hidden="true"
              tabIndex={-1}
            >
              <source media="(max-width: 780px)" src="/video/gpt_africa_film_mobile.mp4" type="video/mp4" />
              <source media="(max-width: 780px)" src="/video/gpt_africa_film_mobile.webm" type='video/webm; codecs="vp9"' />
              <source src="/video/gpt_africa_film_desktop.webm" type='video/webm; codecs="vp9"' />
              <source src="/video/gpt_africa_film_desktop.mp4" type="video/mp4" />
            </video>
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
