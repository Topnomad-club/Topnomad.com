import gsap from "gsap";

/** Play-once entrances for the phone Journey and Tours chapters. Layout stays in
 * normal document flow: no pin, no sticky stage and no scroll-linked movement. */
export function revealPhoneJourney(root: HTMLElement) {
  const entrances = new Map<Element, gsap.core.Timeline>();
  root.querySelectorAll<HTMLElement>(".gpt-band").forEach((band, index) => {
    entrances.set(band, gsap.timeline({ paused: true })
      .fromTo(band.querySelector(".gpt-band-media"), { xPercent: index === 1 ? 10 : -10, autoAlpha: 0 },
        { xPercent: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0)
      .fromTo(band.querySelectorAll(".gpt-band-label-i, .gpt-band-copy .gpt-rise-i"), { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.15));
  });
  const row = root.querySelector<HTMLElement>(".gpt-tours-stage");
  if (row) entrances.set(row, gsap.timeline({ paused: true })
    .fromTo(row.querySelectorAll(".gpt-tour-card"), { x: 48, autoAlpha: 0 },
      { x: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity,visibility" }));

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    const passed = entry.boundingClientRect.bottom < 0;
    if (!entry.isIntersecting && !passed) return;
    observer.unobserve(entry.target);
    // Chapters above a restored position are simply complete.
    if (passed) entrances.get(entry.target)?.progress(1);
    else entrances.get(entry.target)?.play();
  }), { threshold: 0.15 });
  entrances.forEach((_, element) => observer.observe(element));
  return () => {
    observer.disconnect();
    entrances.forEach(timeline => timeline.revert());
  };
}
