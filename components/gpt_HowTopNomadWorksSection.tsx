"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProcessPanel from "./gpt_ProcessPanel";
import { PROCESS_STEPS } from "./gpt_processStepsData";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function HowTopNomadWorksSection() {
  const rootRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const stopRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const panelRefs = useRef<Array<HTMLLIElement | null>>([]);
  const activeRef = useRef(0);
  const [phone, setPhone] = useState(false);
  const [phoneStep, setPhoneStep] = useState(0);
  const [processPlaying, setProcessPlaying] = useState(true);
  const [processVisible, setProcessVisible] = useState(false);
  const [processFocused, setProcessFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    const root = rootRef.current;
    const observer = new IntersectionObserver(([entry]) => setProcessVisible(entry.isIntersecting && entry.intersectionRatio >= .5), { threshold: [.5] });
    if (root) observer.observe(root);
    return () => { observer.disconnect(); query.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    if (!phone || !processPlaying || !processVisible || processFocused || reducedMotion) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => setPhoneStep(step => (step + 1) % PROCESS_STEPS.length), 3800);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", schedule); };
  }, [phone, phoneStep, processPlaying, processVisible, processFocused, reducedMotion]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 780px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const ignoreRejectedWalletPrompt = (event: PromiseRejectionEvent) => {
      const reason = event.reason as { code?: number; message?: string } | undefined;
      if (reason?.code === 4001 && reason.message === "User rejected the request.") {
        event.preventDefault();
      }
    };
    window.addEventListener("unhandledrejection", ignoreRejectedWalletPrompt);
    return () => window.removeEventListener("unhandledrejection", ignoreRejectedWalletPrompt);
  }, []);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const left = leftRef.current;
    const marker = markerRef.current;
    const panels = panelRefs.current.filter(Boolean) as HTMLLIElement[];
    const stops = stopRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!root || !left || !marker || panels.length !== 3 || stops.length !== 3) return;

    let cancelled = false;
    let context: gsap.Context | null = null;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      context = gsap.context(() => {
        const match = gsap.matchMedia();

        match.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
          const layout = root.querySelector<HTMLElement>(".gpt-process-layout");
          if (!layout) return;

          const imageGroups = panels.map((panel) => ({
            semantic: panel.querySelector<HTMLElement>(".gpt-process-image-semantic"),
            layer: panel.querySelector<HTMLElement>(".gpt-process-strips"),
            strips: gsap.utils.toArray<HTMLElement>(".gpt-process-strip", panel),
            images: gsap.utils.toArray<HTMLElement>(".gpt-process-strip img", panel),
          }));

          const rail = marker.parentElement;
          if (!rail) return;
          const railTop = rail.getBoundingClientRect().top;
          const markerStops = stops.map((stop) => {
            const rect = stop.getBoundingClientRect();
            return rect.top - railTop + rect.height / 2 - marker.offsetHeight / 2;
          });

          gsap.set(panels, { yPercent: 108, autoAlpha: 0 });
          gsap.set(panels[0], { yPercent: 0, autoAlpha: 1 });
          gsap.set(root.querySelectorAll(".gpt-process-intro-rise, .gpt-process-copy-rise"), {
            yPercent: 0,
            opacity: 1,
            visibility: "visible",
          });
          imageGroups.forEach((group) => {
            if (group.semantic) gsap.set(group.semantic, { opacity: 0 });
            if (group.layer) gsap.set(group.layer, { autoAlpha: 1 });
            gsap.set(group.strips, { clipPath: "inset(0 100% 0 0)" });
            gsap.set(group.images, { scale: 1.14 });
          });
          gsap.set(marker, { y: markerStops[0] });

          const revealStep = (timeline: gsap.core.Timeline, index: number, at: number) => {
            const previous = index - 1;
            timeline
              .to(panels[previous], {
                yPercent: -108,
                autoAlpha: 0,
                duration: 0.55,
                ease: "power3.inOut",
              }, at)
              .to(panels[index], {
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.55,
                ease: "power3.inOut",
              }, at)
              .to(marker, {
                y: markerStops[index],
                duration: 0.55,
                ease: "power3.inOut",
              }, at)
              .to(imageGroups[index].strips, {
                clipPath: "inset(0 0% 0 0)",
                duration: 0.78,
                stagger: 0.018,
                ease: "power3.out",
              }, at + 0.08)
              .to(imageGroups[index].images, {
                scale: 1,
                duration: 1.05,
                ease: "power3.out",
              }, at + 0.08)
              .set(imageGroups[index].semantic, { opacity: 1 }, at + 1.14)
              .set(imageGroups[index].layer, { autoAlpha: 0 }, at + 1.14);
          };

          // Reveal Step 01 as it approaches the reading zone, not hundreds of
          // pinned pixels later. The stage must not arrive with an empty photo.
          const firstImage = gsap.timeline({ paused: true });
          firstImage
            .to(imageGroups[0].strips, {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.78,
              stagger: 0.018,
              ease: "power3.out",
            }, 0.06)
            .to(imageGroups[0].images, {
              scale: 1,
              duration: 1.05,
              ease: "power3.out",
            }, 0.06)
            .set(imageGroups[0].semantic, { opacity: 1 }, 1.15)
            .set(imageGroups[0].layer, { autoAlpha: 0 }, 1.15);
          const firstImageTrigger = ScrollTrigger.create({
            trigger: root, start: "top 55%", end: "top top", scrub: 0.25,
            animation: firstImage, invalidateOnRefresh: true,
            onRefresh: self => { firstImage.totalProgress(self.progress); },
          });
          const sequence = gsap.timeline({ paused: true });
          sequence.to({}, { duration: 1.6 });
          revealStep(sequence, 1, sequence.duration());
          sequence.to({}, { duration: 0.5 });
          revealStep(sequence, 2, sequence.duration());
          sequence.to({}, { duration: 0.48 });

          const updateActiveStep = () => {
            const nextActive = panels.reduce((visibleIndex, panel, index) => {
              const opacity = Number(gsap.getProperty(panel, "opacity"));
              const visibleOpacity = Number(gsap.getProperty(panels[visibleIndex], "opacity"));
              return opacity > visibleOpacity ? index : visibleIndex;
            }, 0);
            activeRef.current = nextActive;
            root.dataset.activeStep = PROCESS_STEPS[nextActive].id;
          };
          // Read the rendered animation, not the raw scroll event ahead of a
          // scrub tween. Otherwise the marker and visible step disagree.
          sequence.eventCallback("onUpdate", updateActiveStep);
          const sequenceTrigger = ScrollTrigger.create({
            trigger: root,
            start: "top top",
            end: "+=420%",
            pin: layout,
            pinSpacing: true,
            scrub: 0.4,
            anticipatePin: 1,
            animation: sequence,
            onRefresh(self) {
              sequence.totalProgress(self.progress);
              updateActiveStep();
            },
          });
          const syncRestoredScroll = () => {
            firstImageTrigger.getTween()?.progress(1);
            firstImage.totalProgress(firstImageTrigger.progress);
            sequenceTrigger.getTween()?.progress(1);
            sequence.totalProgress(sequenceTrigger.progress);
            updateActiveStep();
          };
          root.dataset.motionReady = "true";
          window.addEventListener("gpt:scroll-restored", syncRestoredScroll);

          return () => {
            delete root.dataset.motionReady;
            window.removeEventListener("gpt:scroll-restored", syncRestoredScroll);
            sequenceTrigger.kill();
            firstImageTrigger.kill();
            firstImage.kill();
            sequence.kill();
          };
        });

        match.add("(min-width: 781px) and (max-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
          const masks = gsap.utils.toArray<HTMLElement>(".gpt-process-intro-rise", root);
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: "top 88%",
              once: true,
            },
          }).fromTo(masks, { yPercent: 112 }, {
            yPercent: 0,
            duration: 0.82,
            stagger: 0.07,
            ease: "power4.out",
          });

          const panelReveals = panels.map((panel) => {
            const copy = gsap.utils.toArray<HTMLElement>(".gpt-process-copy-rise", panel);
            return gsap.timeline({
              scrollTrigger: {
                trigger: panel,
                start: "top 82%",
                once: true,
              },
            }).fromTo(copy, { yPercent: 112, opacity: 0.01 }, {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.09,
              ease: "power4.out",
            });
          });
          return () => {
            timeline.scrollTrigger?.kill();
            timeline.kill();
            panelReveals.forEach((reveal) => {
              reveal.scrollTrigger?.kill();
              reveal.kill();
            });
          };
        });

        return () => match.revert();
      }, root);
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, []);

  return (
    <section id="how-it-works" className="gpt-process" ref={rootRef} aria-labelledby="gpt-process-title" data-active-step={phone ? `0${phoneStep + 1}` : "01"} data-phone-steps={phone || undefined}>
      <div className="gpt-process-layout">
        <div className="gpt-process-left" ref={leftRef}>
          <div className="gpt-process-rail" aria-hidden="true">
            <span className="gpt-process-rail-line" />
            {PROCESS_STEPS.map((step, index) => (
              <span
                className="gpt-process-stop"
                ref={(node) => { stopRefs.current[index] = node; }}
                key={step.id}
              />
            ))}
            <span className="gpt-process-marker" ref={markerRef} />
          </div>

          <div className="gpt-process-intro">
            <div className="gpt-process-mask">
              <p className="gpt-process-label gpt-process-intro-rise">How Top Nomads works</p>
            </div>
            <h2 id="gpt-process-title">
              <span className="gpt-process-mask"><span className="gpt-process-intro-rise">You tell us where.</span></span>
              <span className="gpt-process-mask"><span className="gpt-process-intro-rise">We handle the how.</span></span>
            </h2>
            <div className="gpt-process-mask gpt-process-intro-mask">
              <p className="gpt-process-introduction gpt-process-intro-rise">
                A clear brief becomes a considered journey, with every detail researched, checked and held together.
              </p>
            </div>
          </div>
        </div>

        {phone && <div className="gpt-process-picker" onFocusCapture={() => setProcessFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProcessFocused(false); }} role="group" aria-label="How it works steps">
          {["Your brief", "The plan", "Your trip"].map((label, index) => (
            <button key={label} type="button" aria-controls={`gpt-process-step-${index + 1}`} aria-pressed={phoneStep === index} onClick={() => { setProcessPlaying(false); setPhoneStep(index); }}>
              <span aria-hidden="true">0{index + 1}</span>{label}
            </button>
          ))}
        </div>}
        {phone && !reducedMotion && <button type="button" className="gpt-process-playback" aria-label={processPlaying ? "Pause process showcase" : "Play process showcase"} onClick={() => setProcessPlaying(playing => !playing)}>{processPlaying ? "Pause" : "Play"}</button>}
        <ol className="gpt-process-panels">
          {PROCESS_STEPS.map((step, index) => (
            <ProcessPanel
              step={step}
              phoneActive={phone ? phoneStep === index : undefined}
              ref={(node) => { panelRefs.current[index] = node; }}
              key={step.id}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
