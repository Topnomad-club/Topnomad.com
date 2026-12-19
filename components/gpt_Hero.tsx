"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import TransitionLink from "./gpt_TransitionLink";
import { useNavigationMenu } from "./gpt_useNavigationMenu";

const HERO_IMAGE = "/images/gpt_hero_environment.webp";
const HERO_MOBILE_IMAGE = "/images/gpt_hero_environment_mobile.webp";
const heroImageProps = getImageProps({
  src: HERO_IMAGE, alt: "A private coastal terrace looking across the sea toward a mountainous horizon",
  width: 1920, height: 1080, sizes: "100vw", quality: 78, loading: "eager", fetchPriority: "high",
}).props;
const heroMobileImageProps = getImageProps({
  src: HERO_MOBILE_IMAGE, alt: heroImageProps.alt,
  width: 780, height: 1200, sizes: "max(100vw, 65svh)", quality: 78,
}).props;

const LOADER_MARK_WINDOW_MS = 500;
const HERO_IMAGE_WAIT_MS = 1200;
const loadingLetters = Array.from("LOADING");

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const { headerRef, menuOpen, setMenuOpen } = useNavigationMenu();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const boot = document.getElementById("gpt-home-intro");
    const bootTime = boot?.dataset.gptHomeIntro;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (bootTime === undefined || motion.matches || window.scrollY > window.innerHeight) {
      root.dataset.introState = "ready";
      return;
    }

    // Start the handoff from the parse-time cover. The loader's opening frames
    // are already running in CSS, including while this component hydrates.
    const started = Number(bootTime);
    const image = root.querySelector<HTMLImageElement>(".gpt-hero-photo");
    let deadline: number;
    let revealTimer: number;
    let timeline: gsap.core.Timeline | undefined;

    const context = gsap.context(() => {
      const overlay = ".gpt-preloader";
      const photo = ".gpt-hero-photo";
      const heroLines = gsap.utils.toArray<HTMLElement>(".gpt-hero-line-inner");
      const lineRevealers = heroLines.map((line) => ({
        line,
        terracotta: line.parentElement?.querySelector<HTMLElement>(".gpt-line-revealer-terracotta"),
        cream: line.parentElement?.querySelector<HTMLElement>(".gpt-line-revealer-cream"),
      }));

      root.dataset.introState = "loading";
      gsap.set(photo, { autoAlpha: 1, scale: 1.025 });
      gsap.set(".gpt-nav", { y: -300 });
      gsap.set(heroLines, { autoAlpha: 0 });
      gsap.set(".gpt-line-revealer", { scaleX: 0, transformOrigin: "left center" });
      gsap.set([".gpt-hero-copy", ".gpt-hero-cta"], { autoAlpha: 0, y: 40 });
      timeline = gsap.timeline({
        paused: true, defaults: { ease: "power3.out" },
        onComplete: () => { root.dataset.introState = "ready"; },
      });
      timeline
        .to(".gpt-loader-lockup", { autoAlpha: 0, y: -6, duration: 0.24 })
        .to(overlay, { "--gpt-wipe": "90deg", duration: 0.76, ease: "power3.inOut",
          onStart: () => { root.dataset.introState = "revealing"; },
        }, "<")
        .to(".gpt-nav", { y: 0, duration: 0.62 }, 0.24)
        .to(photo, { scale: 1, duration: 0.76 }, 0.1);

      lineRevealers.forEach((reveal, index) => {
        if (!reveal.terracotta || !reveal.cream) return;
        const lineTimeline = gsap.timeline();

        [reveal.terracotta, reveal.cream].forEach((block, blockIndex) => {
          const blockTimeline = gsap.timeline({ delay: blockIndex * 0.1 });
          blockTimeline
            .to(block, { scaleX: 1, duration: 0.36, ease: "power4.inOut" })
            .set(block, { transformOrigin: "right center" })
            .to(block, { scaleX: 0, duration: 0.36, ease: "power4.inOut" });
          lineTimeline.add(blockTimeline, 0);
        });

        lineTimeline.set(reveal.line, { autoAlpha: 1 }, 0.36);
        timeline?.add(lineTimeline, 0.36 + index * 0.22);
      });

      timeline
        .to(".gpt-hero-copy", { y: 0, autoAlpha: 1, duration: 0.48 }, 0.93)
        .to(".gpt-hero-cta", { y: 0, autoAlpha: 1, duration: 0.48 }, 1.02)
        .set(overlay, { display: "none" }, 0.76);

    }, rootRef);

    const reveal = () => {
      stopWaiting();
      timeline?.play();
    };
    const ready = () => {
      window.clearTimeout(revealTimer);
      revealTimer = window.setTimeout(reveal, Math.max(0, started + LOADER_MARK_WINDOW_MS - performance.now()));
    };
    const stopWaiting = () => {
      window.clearTimeout(deadline);
      window.clearTimeout(revealTimer);
      image?.removeEventListener("load", ready);
      image?.removeEventListener("error", ready);
    };
    const reduce = () => {
      if (!motion.matches) return;
      stopWaiting();
      context.revert();
      root.dataset.introState = "ready";
    };
    deadline = window.setTimeout(reveal, Math.max(0, started + HERO_IMAGE_WAIT_MS - performance.now()));
    image?.addEventListener("load", ready);
    image?.addEventListener("error", ready);
    if (!image || image.complete) ready();
    motion.addEventListener("change", reduce);

    return () => {
      stopWaiting();
      motion.removeEventListener("change", reduce);
      context.revert();
      delete root.dataset.introState;
    };
  }, []);

  return (
    <section id="top" ref={rootRef} className="gpt-hero" aria-labelledby="gpt-hero-title">
      <div className="gpt-preloader" role="status" aria-label="Preparing Top Nomads">
        <div className="gpt-loader-lockup" aria-hidden="true">
          <div className="gpt-loader-marks">
            {Array.from({ length: 4 }).map((_, index) => (
              <Image
                className="gpt-loader-mark"
                src="/brand/gpt_mark_white.png"
                alt=""
                width={512}
                height={529}
                sizes="44px"
                quality={78}
                priority
                key={index}
              />
            ))}
          </div>
          <p className="gpt-loader-copy">
            {loadingLetters.map((letter, index) => (
              <span className="gpt-loader-letter" key={`${letter}-${index}`} style={{ animationDelay: `${index * 38}ms` }}>{letter}</span>
            ))}
          </p>
        </div>
      </div>

      <picture>
        <source media="(max-width: 780px)" srcSet={heroMobileImageProps.srcSet} sizes="max(100vw, 65svh)" />
        <img {...heroImageProps} src={heroImageProps.src} className="gpt-hero-photo" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      </picture>

      <header className="gpt-nav" ref={headerRef}>
        <a className="gpt-brand" href="#top" aria-label="Top Nomads home">
          <Image src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width={220} height={90} priority />
        </a>
        <div className="gpt-nav-right" data-menu-open={menuOpen || undefined}>
          <nav className="gpt-nav-links" aria-label="Primary navigation">
            <TransitionLink id="gpt-nav-trips" href="/campaigns">Trips</TransitionLink>
            <a href="/services">Services</a>
            <a href="/academy">Academy</a>
            <a href="#about">About</a>
          </nav>
          <button
            className="gpt-menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="gpt-mobile-menu"
            tabIndex={0}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        <div className="gpt-nav-expanded" data-open={menuOpen || undefined} aria-hidden={!menuOpen}>
          <nav aria-label="Expanded navigation">
            <TransitionLink id="gpt-menu-trips" href="/campaigns" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Trips</TransitionLink>
            <a href="/services" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Services</a>
            <a href="/academy" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Academy</a>
            <a href="#about" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>About</a>
          </nav>
          <TransitionLink id="gpt_plan_nav_cta" className="gpt-nav-expanded-cta" href="/plan" tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>Plan My Trip</TransitionLink>
          <button
            className="gpt-menu-button gpt-nav-expanded-close"
            type="button"
            aria-label="Close navigation"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className="gpt-hero-content">
        <h1 id="gpt-hero-title">
          <span className="gpt-hero-line">
            <span className="gpt-hero-line-inner">More being there.{" "}</span>
            <span className="gpt-line-revealer gpt-line-revealer-terracotta" />
            <span className="gpt-line-revealer gpt-line-revealer-cream" />
          </span>
          <span className="gpt-hero-line">
            <span className="gpt-hero-line-inner">Less getting there.</span>
            <span className="gpt-line-revealer gpt-line-revealer-terracotta" />
            <span className="gpt-line-revealer gpt-line-revealer-cream" />
          </span>
        </h1>
        <p className="gpt-hero-copy">
          Visas, stays, drivers and the details between, planned around you.
        </p>
        <TransitionLink id="gpt_plan_hero_cta" className="gpt-hero-cta" href="/plan">
          <span>Plan My Trip</span>
        </TransitionLink>
      </div>

      <div id="gpt-mobile-menu" className="gpt-mobile-menu" data-open={menuOpen || undefined} inert={!menuOpen} aria-hidden={!menuOpen}>
        <p className="gpt-menu-label">Explore Top Nomads</p>
        <div className="gpt-menu-primary">
          <TransitionLink id="gpt-home-mobile-trips" href="/campaigns" onClick={() => setMenuOpen(false)}>Trips</TransitionLink>
          <a href="/services" onClick={() => setMenuOpen(false)}>Services</a>
            <a href="/academy" onClick={() => setMenuOpen(false)}>Academy</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </div>
        <TransitionLink id="gpt_plan_mobile_cta" className="gpt-menu-cta" href="/plan" onClick={() => setMenuOpen(false)}>Plan My Trip</TransitionLink>
      </div>
    </section>
  );
}
