"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { deckPoses } from "./gpt_deckMotion";

export function CampaignMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let disposed = false;
    let revert: (() => void) | undefined;

    async function initialize() {
      // Until every import succeeds, the server-rendered static page is the final state.
      const [{ default: gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"),
      ]);
      await document.fonts.ready;
      if (disposed || !root) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const media = gsap.matchMedia();
      revert = () => media.revert();

      media.add({
        reduced: "(prefers-reduced-motion: reduce)",
        desktop: "(min-width: 768px)",
        mobile: "(max-width: 767px)",
        // Reserve the static fallback for genuinely short landscape windows,
        // not ordinary laptop windows at 125% browser zoom.
        enoughHeight: "(min-height: 480px)",
      }, (context) => {
        const { reduced, mobile, enoughHeight } = context.conditions!;
        if (reduced) return;
        const scrollBeforeSetup = window.scrollY;
        const splitHeadings: ReturnType<typeof SplitText.create>[] = [];
        const deck = root.querySelector<HTMLElement>("[data-campaign-deck]");
        const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-campaign-card]"));

        const cleanup = () => {
          splitHeadings.forEach((split) => split.revert());
          deck?.removeAttribute("data-stack-mode");
          deck?.style.removeProperty("--gpt-deck-card-height");
          root.removeAttribute("data-motion-ready");
        };

        try {
          root.setAttribute("data-motion-ready", "true");
          // Do not replay a load reveal over a browser-restored scroll position.
          if (window.scrollY < 80) {
            const image = root.querySelector("[data-campaign-hero-image]");
            if (image) gsap.fromTo(image, { scale: 1.04, clipPath: "inset(0% 0% 7% 0%)" }, { scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .85, ease: "power3.out", clearProps: "transform,clipPath" });

            root.querySelectorAll<HTMLElement>("[data-campaign-title] > span").forEach((line) => {
              const split = SplitText.create(line, {
                type: "words,chars",
                aria: "auto",
                autoSplit: true,
                onSplit(self) {
                  return gsap.from(self.chars, { x: 100, opacity: 0, skewX: 20, duration: .65, stagger: .018, ease: "power3.out" });
                },
              });
              splitHeadings.push(split);
            });
          }

          root.querySelectorAll<HTMLElement>("[data-campaign-display]").forEach((element) => {
            if (element.getBoundingClientRect().bottom < 0) return;
            splitHeadings.push(SplitText.create(element, {
              type: "words,chars",
              aria: "auto",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.chars, {
                  x: 100, opacity: 0, skewX: 20,
                  duration: .65, stagger: .018, ease: "power3.out",
                  scrollTrigger: { trigger: element, start: "top 78%", once: true },
                });
              },
            }));
          });

          // Canonical reveal A: Terrene's actual line masks, not whole-block fades.
          // Auto-split preserves correct wrapping after a responsive font/width change.
          root.querySelectorAll<HTMLElement>("[data-campaign-copy]").forEach((element) => {
            if (element.getBoundingClientRect().bottom < 0) return;
            const split = SplitText.create(element, {
              type: "lines",
              mask: "lines",
              linesClass: "gpt-campaign-line",
              aria: "auto",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 100,
                  duration: 1,
                  stagger: .1,
                  ease: "power4.out",
                  scrollTrigger: { trigger: element, start: "top 80%", once: true },
                });
              },
            });
            splitHeadings.push(split);
          });

          // Terrene FeaturedProjects: the outgoing surface recedes, tilts and
          // darkens while the next chapter arrives. Preserve native flow and the
          // existing single deck pin instead of copying its additional long pins.
          const heroScene = root.querySelector("[data-campaign-hero-scene]");
          if (heroScene && deck) {
            gsap.to(heroScene, {
              yPercent: -7, scale: .93, rotationX: mobile ? 0 : 6, opacity: .6,
              ease: "none",
              scrollTrigger: { trigger: deck, start: "clamp(top 95%)", end: "top 15%", scrub: true },
            });
          }

          const handled = root.querySelector("[data-campaign-handled]");
          const afterDeck = root.querySelector("[data-campaign-customize]") ?? handled;
          const deckSurface = root.querySelector("[data-campaign-deck-surface]");
          if (afterDeck && deckSurface) {
            gsap.to(deckSurface, {
              yPercent: -6, scale: .9, rotationX: mobile ? 0 : 6, opacity: .5,
              ease: "none",
              scrollTrigger: { trigger: afterDeck, start: "top bottom", end: "top 25%", scrub: true },
            });
          }

          const stage = root.querySelector<HTMLElement>("[data-campaign-stage]");
          if (stage && stage.getBoundingClientRect().bottom >= 0) {
            gsap.from(stage, {
              y: 22, scale: .975, clipPath: "inset(5% 0% 0% 0% round 20px)",
              duration: .8, ease: "power3.out", clearProps: "transform,clipPath",
              scrollTrigger: { trigger: deck, start: "top 85%", once: true },
            });
            // A one-stop journey still deals its card into view through native
            // scrolling, without creating an empty pinned multi-card sequence.
            if (cards.length === 1) {
              gsap.fromTo(cards[0], { xPercent: mobile ? 65 : 80, rotation: mobile ? 5 : 8 }, {
                xPercent: 0, rotation: 0, ease: "none",
                scrollTrigger: { trigger: stage, start: "top 90%", end: "top 38%", scrub: true },
              });
            }
          }

          const diagram = root.querySelector<HTMLElement>("[data-campaign-diagram]");
          if (diagram && diagram.getBoundingClientRect().bottom >= 0) {
            // Keep the five tiles, connecting curves and result spatially coherent.
            gsap.from(diagram, {
              y: 16, clipPath: "inset(0% 0% 100% 0%)",
              duration: 1.25, ease: "power3.out", clearProps: "transform,clipPath",
              scrollTrigger: { trigger: diagram, start: "top 70%", once: true },
            });
          }

          root.querySelectorAll<HTMLElement>("[data-campaign-rise]").forEach((element) => {
            // Already passed content remains static when restoring history mid-page.
            if (element.getBoundingClientRect().bottom < 0) return;
            gsap.from(element, {
              y: 20,
              opacity: 0,
              duration: .65,
              ease: "power4.out",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: element, start: "top 85%", once: true },
            });
          });

          root.querySelectorAll<HTMLImageElement>("[data-campaign-photo-settle]").forEach((photo) => {
            const frame = photo.parentElement;
            if (!frame || frame.getBoundingClientRect().bottom < 0) return;
            gsap.fromTo(photo, { scale: 1.035 }, {
              scale: 1,
              duration: .42,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: { trigger: frame, start: "top 86%", once: true },
            });
          });

          if (deck && cards.length > 1 && enoughHeight) {
            const naturalCardHeight = Math.max(...cards.map(card => card.clientHeight));
            deck.dataset.stackMode = "active";
            if (mobile) {
              const heading = deck.querySelector<HTMLElement>("[data-campaign-deck-heading]");
              const style = getComputedStyle(deck);
              const headingSpace = heading ? heading.offsetHeight + parseFloat(getComputedStyle(heading).marginBottom) : 0;
              const available = window.innerHeight - headingSpace - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
              deck.style.setProperty("--gpt-deck-card-height", `${Math.min(naturalCardHeight + 2, Math.max(280, available))}px`);
            }
            // Large accessibility text or an unusually narrow phone must not be
            // forced into an absolute-height card. Keep the complete static deck.
            const copyFits = !mobile || cards.every(card =>
              card.scrollHeight <= card.clientHeight + 1 && card.scrollWidth <= card.clientWidth + 1,
            );
            if (!copyFits) {
              deck.removeAttribute("data-stack-mode");
              deck.style.removeProperty("--gpt-deck-card-height");
            }
            const render = (progress: number) => {
              deckPoses(progress, cards.length, Boolean(mobile)).forEach((pose, index) => {
                gsap.set(cards[index], {
                  xPercent: pose.xPercent,
                  yPercent: pose.yPercent,
                  rotation: pose.rotation,
                  scale: pose.scale,
                  autoAlpha: pose.visible ? 1 : 0,
                  force3D: true,
                });
              });
            };
            const working = () => gsap.set(cards, { willChange: "transform" });
            const resting = () => gsap.set(cards, { clearProps: "willChange" });
            if (copyFits) {
              render(0);
              ScrollTrigger.create({
                trigger: deck,
                start: "top top",
                end: () => `+=${Math.round(window.innerHeight * (mobile ? .85 : 1.05) * (cards.length - 1))}`,
                pin: true,
                pinSpacing: true,
                // Resolve the pin's added document space before downstream text
                // and handoff triggers, even though they were registered earlier.
                refreshPriority: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => render(self.progress),
                onEnter: working,
                onEnterBack: working,
                onLeave: resting,
                onLeaveBack: resting,
              });
            }
          }
          // Fonts and opt-in stacking change geometry. Resolve every chapter's
          // trigger against the final pin spacing before the next paint.
          ScrollTrigger.refresh();
          // Collapsing the readable three-card fallback can momentarily clamp a
          // browser-restored position before pin spacing exists. Keep that native
          // position after the synchronous enhancement, with no scroll animation.
          if (window.scrollY !== scrollBeforeSetup) {
            window.scrollTo({ top: scrollBeforeSetup, behavior: "instant" });
            ScrollTrigger.update();
          }
          return cleanup;
        } catch (error) {
          cleanup();
          // Revert this matchMedia context, not other pages' ScrollTriggers.
          context.revert();
          console.error("Campaign motion unavailable. Showing static layout.", error);
        }
      }, root);
    }

    void initialize().catch((error) => {
      revert?.();
      root.removeAttribute("data-motion-ready");
      root.querySelector("[data-campaign-deck]")?.removeAttribute("data-stack-mode");
      console.error("Campaign motion could not initialize. Showing static layout.", error);
    });

    return () => { disposed = true; revert?.(); };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
