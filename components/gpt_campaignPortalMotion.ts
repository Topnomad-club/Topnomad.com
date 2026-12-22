import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function connectCampaignPassage(root: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger);
  const incoming = root.querySelector<HTMLElement>("[data-portal-stage]");
  if (!incoming) return () => {};
  const context = gsap.context(() => {
    const media = gsap.matchMedia();
    media.add({ reduce: "(prefers-reduced-motion: reduce)", mobile: "(max-width: 700px)", desktop: "(min-width: 701px)" }, (match) => {
      if (match.conditions?.reduce) return;
      root.dataset.handoff = "true";
      // The passage now follows Africa. Preserve its existing film release;
      // never write to that sticky stage or its independently owned transforms.
      const passage = gsap.timeline({ scrollTrigger: {
        id: "gpt-campaign-passage", trigger: root,
        start: "top bottom", end: "top 20%", scrub: true, invalidateOnRefresh: true,
      } });
      passage.fromTo(incoming,
        { scale: .96, clipPath: "inset(12% 0 0 0 round 28px)", transformOrigin: "50% 0%" },
        { scale: 1, clipPath: "inset(0% 0 0 0 round 0px)", ease: "power2.out", duration: 1 }, 0);
      ScrollTrigger.refresh();
      return () => { delete root.dataset.handoff; };
    });
    return () => media.revert();
  }, root);
  return () => context.revert();
}

export const CURVE_CLOSED = "M1.16,-0.1 C0.99,0.22 1.04,0.73 1.2,1.1 L1.5,1.1 L1.5,-0.1 Z";
export const CURVE_OPEN = "M-0.15,-0.1 C-0.4,0.22 -0.35,0.73 -0.1,1.1 L1.5,1.1 L1.5,-0.1 Z";

export function enterCampaign(root: HTMLElement, slide: HTMLElement) {
  return gsap.context(() => {
    const lines = slide.querySelectorAll<HTMLElement>("[data-title-line]");
    const timeline = gsap.timeline();
    timeline.fromTo(root.querySelector("[data-portal-header]"), { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" });
    lines.forEach((line, index) => {
      timeline.fromTo(line.querySelectorAll("[data-title-char]"), { x: 38, skewX: 20, opacity: 0 }, { x: 0, skewX: 0, opacity: 1, duration: 0.65, stagger: 0.022, ease: "power3.out" }, 0.35 + index * 0.1);
    });
    timeline.fromTo(slide.querySelectorAll("[data-copy-rise]"), { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: "power4.out" }, 0.8);
  }, root);
}

export function changeCampaign(outgoing: HTMLElement, incoming: HTMLElement, mask: SVGPathElement, direction: number, onComplete: () => void, preview?: HTMLElement | null) {
  const cover = incoming.querySelector<HTMLElement>("[data-cover-clip]")!;
  const image = incoming.querySelector<HTMLElement>("[data-cover-image]")!;
  const id = mask.parentElement!.id;
  gsap.set(incoming, { visibility: "visible", opacity: 1, zIndex: 3 });
  gsap.set(cover, { clipPath: `url(#${id})` });
  gsap.set(mask, { attr: { d: CURVE_CLOSED } });
  const timeline = gsap.timeline({
    onComplete: () => {
      onComplete();
      requestAnimationFrame(() => {
        if (!incoming.isConnected) return;
        gsap.set([incoming, outgoing], { clearProps: "opacity,visibility,zIndex" });
        gsap.set(cover, { clearProps: "clipPath" });
        gsap.set(image, { clearProps: "transform" });
        gsap.set([...incoming.querySelectorAll("[data-title-line], [data-copy-rise]"), ...outgoing.querySelectorAll("[data-title-line], [data-copy-rise]")], { clearProps: "transform,opacity" });
        if (preview?.isConnected && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.fromTo(preview.querySelector("img"), { xPercent: 16, scale: 1.04, opacity: 0 }, { xPercent: 0, scale: 1, opacity: 1, duration: .5, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" });
          gsap.fromTo(preview.querySelector("span"), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" });
        } else if (preview?.isConnected) {
          gsap.set(preview.querySelectorAll("img, span"), { clearProps: "transform,opacity" });
        }
      });
    },
  });
  timeline.to(mask, { attr: { d: CURVE_OPEN }, duration: 0.95, ease: "power3.inOut" }, 0);
  timeline.fromTo(image, { scale: 1.06 }, { scale: 1, duration: 1.05, ease: "power3.out" }, 0);
  timeline.to(outgoing.querySelectorAll("[data-title-line]"), { yPercent: -direction * 110, opacity: 0, duration: 0.46, ease: "power3.inOut" }, 0);
  timeline.fromTo(incoming.querySelectorAll("[data-title-line]"), { yPercent: direction * 112, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.045, ease: "power4.out" }, 0.14);
  timeline.to(outgoing.querySelectorAll("[data-copy-rise]"), { opacity: 0, duration: 0.2 }, 0);
  timeline.fromTo(incoming.querySelectorAll("[data-copy-rise]"), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.58, stagger: 0.05, ease: "power4.out" }, 0.35);
  if (preview) {
    timeline.to(preview.querySelector("img"), { xPercent: -12, opacity: 0, duration: .25, ease: "power3.inOut", overwrite: true }, .78);
    timeline.to(preview.querySelector("span"), { yPercent: -55, opacity: 0, duration: .25, ease: "power3.inOut", overwrite: true }, .78);
  }
  // Keep the assigned curved reveal, but settle phone gestures promptly.
  if (window.matchMedia("(max-width: 700px)").matches) timeline.timeScale(2.5);
  return timeline;
}
