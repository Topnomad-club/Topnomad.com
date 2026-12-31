"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HumanReasonMedia, {
  MobileVenetianImage,
  type HumanReasonMediaHandle,
} from "./gpt_HumanReasonMedia";
import { HUMAN_REASONS } from "./gpt_humanReasonsData";

gsap.registerPlugin(ScrollTrigger);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const REASON_STARTS = [0.23, 0.36, 0.49, 0.62, 0.75];
const TRANSITION_LENGTH = 0.075;

function splitHeading(text: string) {
  return text.split(" ").map((word, wordIndex) => (
    <span className="gpt-hr-word" aria-hidden="true" key={`${word}-${wordIndex}`}>
      {Array.from(word).map((character, characterIndex) => (
        <span className="gpt-hr-char" key={`${character}-${characterIndex}`}>
          {character}
        </span>
      ))}
      {wordIndex < text.split(" ").length - 1 ? <>&nbsp;</> : null}
    </span>
  ));
}

function progressState(progress: number) {
  if (progress < REASON_STARTS[0]) return { index: 0, from: 0, to: 0, local: 1 };

  for (let transition = 0; transition < REASON_STARTS.length; transition += 1) {
    const start = REASON_STARTS[transition];
    const end = start + TRANSITION_LENGTH;
    if (progress < start) break;
    if (progress <= end) {
      return {
        index: transition + (progress > start + TRANSITION_LENGTH * 0.46 ? 1 : 0),
        from: transition,
        to: transition + 1,
        local: gsap.utils.clamp(0, 1, (progress - start) / TRANSITION_LENGTH),
      };
    }
  }

  const passed = REASON_STARTS.filter((start) => progress > start + TRANSITION_LENGTH).length;
  const index = Math.min(HUMAN_REASONS.length - 1, passed);
  return { index, from: index, to: index, local: 1 };
}

export default function HumanReasonsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HumanReasonMediaHandle>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const mobileRailItemsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileActiveIndex, setMobileActiveIndex] = useState(0);
  const [mobileEnhanced, setMobileEnhanced] = useState(false);
  const selectMobile = useRef<(index: number, keyboard: boolean) => void>(() => {});

  const heading = "Every journey starts with a reason.";
  const headingCharacters = useMemo(() => splitHeading(heading), []);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const desktop = desktopRef.current;
    const media = mediaRef.current;
    if (!root || !desktop || !media) return;

    const context = gsap.context(() => {
      const match = gsap.matchMedia();

      match.add("(min-width: 781px) and (prefers-reduced-motion: no-preference)", () => {
        const chars = gsap.utils.toArray<HTMLElement>(".gpt-hr-char", desktop);
        const eyebrow = desktop.querySelector<HTMLElement>(".gpt-hr-eyebrow");
        const support = desktop.querySelector<HTMLElement>(".gpt-hr-support");
        const index = desktop.querySelector<HTMLElement>(".gpt-hr-index");
        const marker = markerRef.current;
        const items = gsap.utils.toArray<HTMLElement>(".gpt-hr-index-item", desktop);
        const bridge = root.querySelector<HTMLElement>(".gpt-hr-bridge-desktop .gpt-hr-bridge-i");
        if (!eyebrow || !support || !index || !marker || items.length !== HUMAN_REASONS.length) return;

        gsap.set(chars, { yPercent: 115, opacity: 0 });
        gsap.set([eyebrow, support, index], { y: 24, opacity: 0 });
        media.renderTransition(HUMAN_REASONS[0], HUMAN_REASONS[0], 0, true);

        const intro = gsap.timeline({ paused: true })
          .to(eyebrow, { y: 0, opacity: 1, duration: 0.24, ease: "power2.out" }, 0.08)
          .to(chars, {
            yPercent: 0,
            opacity: 1,
            duration: 0.58,
            stagger: 0.014,
            ease: "power3.out",
          }, 0.14)
          .to(support, { y: 0, opacity: 1, duration: 0.36, ease: "power2.out" }, 0.46)
          .to(index, { y: 0, opacity: 1, duration: 0.36, ease: "power2.out" }, 0.58);

        const markerPositions = items.map((item) => item.offsetTop + item.offsetHeight / 2);
        const markerOrigin = marker.offsetHeight / 2;
        gsap.set(marker, { y: markerPositions[0] - markerOrigin });

        let headingRestored = false;
        const restoreHeading = () => {
          if (headingRestored) return;
          headingRestored = true;
          intro.progress(1);
          gsap.set(chars, { yPercent: 0, opacity: 1, visibility: "visible" });
          root.dataset.introComplete = "true";
        };

        const introTrigger = ScrollTrigger.create({
          trigger: desktop,
          start: "top bottom",
          end: "top top",
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate(self) {
            intro.progress(self.progress);
            if (self.progress >= 0.995) restoreHeading();
            media.renderTransition(
              HUMAN_REASONS[0],
              HUMAN_REASONS[0],
              gsap.utils.clamp(0, 1, (self.progress - 0.16) / 0.76),
              true,
            );
          },
        });

        const trigger = ScrollTrigger.create({
          trigger: desktop,
          start: "top top",
          end: "+=250%",
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: restoreHeading,
          onEnterBack: restoreHeading,
          onUpdate(self) {
            restoreHeading();
            const state = progressState(self.progress);
            media.renderTransition(
              HUMAN_REASONS[state.from],
              HUMAN_REASONS[state.to],
              state.local,
            );

            if (state.index !== activeIndexRef.current) {
              activeIndexRef.current = state.index;
              setActiveIndex(state.index);
            }

            const fromY = markerPositions[state.from] ?? markerPositions[state.index];
            const toY = markerPositions[state.to] ?? fromY;
            gsap.set(marker, { y: gsap.utils.interpolate(fromY, toY, state.local) - markerOrigin });
          },
        });

        const bridgeTrigger = bridge
          ? ScrollTrigger.create({
              trigger: bridge,
              start: "top 88%",
              once: true,
              onEnter: () => gsap.fromTo(bridge, { yPercent: 110 }, {
                yPercent: 0,
                duration: 0.8,
                ease: "power3.out",
              }),
            })
          : null;

        return () => {
          introTrigger.kill();
          trigger.kill();
          bridgeTrigger?.kill();
          intro.kill();
        };
      });

      match.add("(max-width: 780px) and (prefers-reduced-motion: no-preference)", () => {
        if (window.innerHeight < 620) return;
        const story = root.querySelector<HTMLElement>(".gpt-hr-mobile-story");
        const track = root.querySelector<HTMLElement>(".gpt-hr-mobile-track");
        if (!story || !track) return;
        root.dataset.mobileStory = "on";
        setMobileEnhanced(true);
        const title = story.querySelector<HTMLElement>(".gpt-hr-mobile-heading-i");
        const entrance = title ? gsap.fromTo(title, { yPercent: 100 }, {
          yPercent: 0, duration: .65, ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 85%", once: true },
        }) : undefined;
        // CSS sticky holds the story. A scripted pin swaps to position: fixed
        // after iPhone scrolling has already moved the page, which shakes.
        const distance = () => Math.max(1, track.offsetHeight - story.offsetHeight);
        let frame = 0;
        const update = () => {
          frame = 0;
          const progress = gsap.utils.clamp(0, 1, -track.getBoundingClientRect().top / distance());
          setMobileActiveIndex(Math.min(HUMAN_REASONS.length - 1, Math.floor(progress * HUMAN_REASONS.length)));
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        window.addEventListener("gpt:scroll-restored", schedule);
        update();
        selectMobile.current = (index, keyboard) => {
          window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (index + .08) / HUMAN_REASONS.length * distance(), behavior: keyboard ? "instant" : "smooth" });
        };
        ScrollTrigger.refresh();
        return () => {
          cancelAnimationFrame(frame);
          window.removeEventListener("scroll", schedule);
          window.removeEventListener("resize", schedule);
          window.removeEventListener("gpt:scroll-restored", schedule);
          entrance?.scrollTrigger?.kill(); entrance?.kill();
          delete root.dataset.mobileStory;
          setMobileEnhanced(false); selectMobile.current = () => {};
        };
      });

      return () => match.revert();
    }, root);

    return () => context.revert();
  }, []);

  useIsoLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(body, { yPercent: 34, opacity: 0 }, {
      yPercent: 0,
      opacity: 1,
      duration: 0.45,
      ease: "power3.out",
    });
    return () => {
      tween.kill();
    };
  }, [activeIndex]);

  useEffect(() => {
    const rail = mobileRailRef.current;
    const item = mobileRailItemsRef.current[mobileActiveIndex];
    if (!rail || !item) return;
    const left = item.offsetLeft - (rail.clientWidth - item.clientWidth) / 2;
    rail.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [mobileActiveIndex]);

  return (
    <section id="about" className="gpt-hr" ref={rootRef} aria-label="Journeys built around people">
      <div className="gpt-hr-desktop" ref={desktopRef}>
        <div className="gpt-hr-copy-column">
          <p className="gpt-hr-eyebrow">Journeys built around people</p>
          <h2 id="gpt-hr-title" aria-label={heading}>{headingCharacters}</h2>
          <p className="gpt-hr-support">
            Time away. A return home. A celebration across cities. Wherever the journey begins,
            we shape the details around the people taking it.
          </p>

          <div className="gpt-hr-index-wrap">
            <span className="gpt-hr-marker" ref={markerRef} aria-hidden="true" />
            <ol className="gpt-hr-index" aria-label="Reasons people travel">
              {HUMAN_REASONS.map((reason, index) => (
                <li className="gpt-hr-index-item" data-active={index === activeIndex || undefined} key={reason.id}>
                  <span className="gpt-hr-index-number">{String(index + 1).padStart(2, "0")}</span>
                  <span>{reason.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="gpt-hr-body-mask">
            <p className="gpt-hr-body" ref={bodyRef} key={HUMAN_REASONS[activeIndex].id}>
              {HUMAN_REASONS[activeIndex].body}
            </p>
          </div>
        </div>

        <HumanReasonMedia initialReason={HUMAN_REASONS[0]} ref={mediaRef} />
      </div>

      <div className="gpt-hr-bridge gpt-hr-bridge-desktop">
        <div className="gpt-hr-bridge-mask">
          <p className="gpt-hr-bridge-i">Tell us what brings you there.</p>
        </div>
      </div>

      <div className="gpt-hr-mobile">
        <div className="gpt-hr-mobile-track">
        <div className="gpt-hr-mobile-story">
        <header className="gpt-hr-mobile-header">
          <p className="gpt-hr-eyebrow">Journeys built around people</p>
          <h2 id="gpt-hr-mobile-title" aria-label={heading}>
            <span className="gpt-hr-mobile-heading-mask" aria-hidden="true">
              <span className="gpt-hr-mobile-heading-i">{heading}</span>
            </span>
          </h2>
          <p className="gpt-hr-support">
            Wherever the journey begins, we shape the details around the people taking it.
          </p>
        </header>

        <div className="gpt-hr-mobile-rail" ref={mobileRailRef} aria-label="Reasons people travel">
          {HUMAN_REASONS.map((reason, index) => (
            <button
              type="button"
              className="gpt-hr-mobile-rail-item"
              data-active={index === mobileActiveIndex || undefined}
              aria-current={index === mobileActiveIndex ? "true" : undefined}
              onClick={event => selectMobile.current(index, event.detail === 0)}
              ref={(node) => { mobileRailItemsRef.current[index] = node; }}
              key={reason.id}
            >
              {String(index + 1).padStart(2, "0")} {reason.label}
            </button>
          ))}
        </div>

        <div className="gpt-hr-mobile-list">
          {HUMAN_REASONS.map((reason, index) => (
            <article
              className="gpt-hr-mobile-entry"
              data-active={index === mobileActiveIndex || undefined}
              aria-hidden={mobileEnhanced && index !== mobileActiveIndex ? true : undefined}
              key={reason.id}
            >
              <MobileVenetianImage reason={reason} active={mobileEnhanced ? index === mobileActiveIndex : undefined} />
              <div className="gpt-hr-mobile-entry-copy">
                <p>{String(index + 1).padStart(2, "0")}</p>
                <h3>{reason.label}</h3>
                <p>{reason.body}</p>
              </div>
            </article>
          ))}
        </div>
        </div>
        </div>
        <div className="gpt-hr-bridge gpt-hr-bridge-mobile">
          <p>Tell us what brings you there.</p>
        </div>
      </div>
    </section>
  );
}
