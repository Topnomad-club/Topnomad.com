import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

export function createClosingMotion(root: HTMLElement) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  let context: gsap.Context | undefined;
  let completed = false;
  let width = window.innerWidth;
  let resizeTimer = 0;
  const build = () => {
  context?.revert();
  context = gsap.context(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const window = root.querySelector<HTMLElement>("[data-closing-window]")!;
      const heading = root.querySelector<HTMLElement>("[data-closing-heading]")!;
      const body = root.querySelector<HTMLElement>("[data-closing-copy]")!;
      const actions = root.querySelector<HTMLElement>("[data-closing-actions]")!;
      let split: SplitText | undefined;
      let entry: gsap.core.Timeline | undefined;
      try {
        split = SplitText.create(body, { type: "lines", mask: "lines", linesClass: "gpt-closing-line" });
        // Terrene window + Copy: the picture opens vertically; text follows.
        entry = gsap.timeline({ onComplete: () => { completed = true; }, scrollTrigger: { id: "gpt-closing-entry", trigger: root, start: "top 85%", once: true } });
        entry.fromTo(window, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)", duration: 1, ease: "power3.inOut" }, 0);
        entry.fromTo(heading, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .85, ease: "power4.out" }, .2);
        entry.fromTo(split.lines, { yPercent: 105 }, { yPercent: 0, duration: .85, stagger: .08, ease: "power4.out" }, .65);
        entry.fromTo(actions, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .75, ease: "power4.out" }, .85);
        root.dataset.motion = "ready";
        if (completed) entry.progress(1);
      } catch (error) {
        entry?.scrollTrigger?.kill();
        entry?.kill();
        split?.revert();
        gsap.set([window, heading, actions], { clearProps: "transform,opacity,clipPath" });
        root.dataset.motion = "fallback";
        console.warn("Top Nomads closing motion skipped; static content preserved.", error);
      }
      return () => { split?.revert(); delete root.dataset.motion; };
    });
    return () => media.revert();
  }, root);
  };
  const resize = () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, 180);
  };
  build();
  window.addEventListener("resize", resize);
  return () => { window.clearTimeout(resizeTimer); window.removeEventListener("resize", resize); context?.revert(); };
}
