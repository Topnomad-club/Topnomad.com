"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type ProcessImageRevealProps = {
  desktopImage: string;
  mobileImage: string;
  alt: string;
};

export default function ProcessImageReveal({ desktopImage, mobileImage, alt }: ProcessImageRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Start with the desktop strip set so the parent section can build its
  // timeline during the first layout pass. Mobile and reduced-motion update
  // immediately after hydration without changing the server/client markup.
  const [stripCount, setStripCount] = useState(18);
  const strips = useMemo(() => Array.from({ length: stripCount }, (_, index) => index), [stripCount]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 900px)");
    const update = () => setStripCount(reduce.matches ? 0 : mobile.matches ? 9 : 18);
    update();
    reduce.addEventListener("change", update);
    mobile.addEventListener("change", update);
    return () => {
      reduce.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
    };
  }, []);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    // The parent owns every desktop state. A child cleanup must not reset
    // its in-progress or restored pinned sequence.
    if (!root || stripCount !== 9) return;

    const semantic = root.querySelector<HTMLElement>(".gpt-process-image-semantic");
    const layer = root.querySelector<HTMLElement>(".gpt-process-strips");
    const stripElements = gsap.utils.toArray<HTMLElement>(".gpt-process-strip", root);
    const stripImages = gsap.utils.toArray<HTMLElement>(".gpt-process-strip img", root);
    if (!semantic || !layer || stripElements.length === 0) return;

    const context = gsap.context(() => {
      gsap.set(layer, { autoAlpha: 0 });
      gsap.set(stripElements, { clipPath: "inset(0 100% 0 0)" });
      gsap.set(stripImages, { scale: stripCount === 9 ? 1.1 : 1.14 });

      const settle = () => {
        gsap.set(semantic, { opacity: 1 });
        gsap.set(layer, { autoAlpha: 0 });
        gsap.set(stripElements, { clearProps: "willChange" });
        gsap.set(stripImages, { clearProps: "willChange" });
      };

        let timeline: gsap.core.Timeline | null = null;
        const observer = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          // Keep the actual photograph beneath the moving strips throughout.
          gsap.set(layer, { autoAlpha: 1 });
          timeline = gsap.timeline({ onComplete: settle })
            .to(stripElements, {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.72,
              stagger: 0.045,
              ease: "power3.out",
            }, 0)
            .to(stripImages, {
              scale: 1,
              duration: 0.8,
              stagger: 0.03,
              ease: "power3.out",
            }, 0);
        }, { threshold: 0.16 });
        observer.observe(root);
        return () => {
          observer.disconnect();
          timeline?.kill();
        };
    }, root);

    return () => {
      context.revert();
      gsap.set([semantic, layer, ...stripElements, ...stripImages], { clearProps: "all" });
    };
  }, [stripCount]);

  return (
    <div className="gpt-process-image" ref={rootRef}>
      <picture>
        <source media="(max-width: 900px)" srcSet={mobileImage} />
        <img className="gpt-process-image-semantic" src={desktopImage} alt={alt} loading="lazy" decoding="async" />
      </picture>
      {stripCount > 0 ? (
        <div className="gpt-process-strips" aria-hidden="true" style={{ "--gpt-process-strip-count": stripCount } as CSSProperties}>
          {strips.map((index) => (
            <span className="gpt-process-strip" style={{ "--gpt-process-strip-i": index } as CSSProperties} key={index}>
              <picture>
                <source media="(max-width: 900px)" srcSet={mobileImage} />
                <img src={desktopImage} alt="" loading="lazy" decoding="async" />
              </picture>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
