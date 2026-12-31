import gsap from "gsap";
import { connectorPlacement } from "./gpt_journeyConnector";
import { journeyImageFit, journeyCounterScale } from "./gpt_journeyImageFit";

/** One phone-sized stage owns the complete band → photograph → tour-card story. */
export function buildMobileJourneyStory(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".gpt-jt-stage")!;
  const track = root.querySelector<HTMLElement>(".gpt-jt-track")!;
  const acts = root.querySelector<HTMLElement>(".gpt-acts")!;
  const tours = root.querySelector<HTMLElement>(".gpt-tours")!;
  const bands = Array.from(root.querySelectorAll<HTMLElement>(".gpt-band"));
  const media = bands.map(b => b.querySelector<HTMLElement>(".gpt-band-media")!);
  const labels = bands.map(b => b.querySelector<HTMLElement>(".gpt-band-label-i")!);
  const copies = bands.map(b => b.querySelector<HTMLElement>(".gpt-band-copy .gpt-rise-i")!);
  const slots = Array.from(root.querySelectorAll<HTMLElement>(".gpt-connector-slot"));
  const arrows = root.querySelectorAll<HTMLElement>(".gpt-mobile-connector-arrow");
  const intro = root.querySelector<HTMLElement>(".gpt-acts-intro")!;
  const promise = root.querySelector<HTMLElement>(".gpt-acts-promise .gpt-rise-i")!;
  const frame = media[2];
  const plane = frame.querySelector<HTMLElement>(".gpt-there-imgwrap")!;
  const photo = plane.querySelector<HTMLElement>(".gpt-band-photo-mobile")!;
  const veil = frame.querySelector<HTMLElement>(".gpt-band-scrim")!;
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".gpt-tour-card"));
  const toursCopy = root.querySelector<HTMLElement>(".gpt-tours-copy")!;
  const anchor = document.createElement("span");
  anchor.className = "gpt-mobile-tours-anchor";
  anchor.id = tours.id;
  tours.removeAttribute("id");
  track.prepend(anchor);
  const prewarm = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    root.querySelectorAll<HTMLImageElement>(".gpt-band-photo-mobile, .gpt-tour-image").forEach(image => { image.loading = "eager"; });
    prewarm.disconnect();
  }, { rootMargin: "1600px 0px" });
  prewarm.observe(track);
  root.dataset.motion = "on";
  root.dataset.mobileStory = "on";
  let stopRendering = () => {};
  const context = gsap.context(() => {
    gsap.set([acts, tours, ...media, ...labels, ...copies, intro, promise, plane, frame, ...cards, toursCopy], { clearProps: "transform,opacity,visibility" });
    const bounds = stage.getBoundingClientRect();
    const height = bounds.height;
    const width = bounds.width;
    const radius = Math.max(width * 1.65, 600);
    const step = 0.66;
    const cardHeight = cards[0].offsetHeight;
    const copyBottom = toursCopy.getBoundingClientRect().bottom - bounds.top;
    const anchorY = Math.min(copyBottom + 24 + cardHeight / 2, height - 16 - cardHeight / 2);
    gsap.set(cards, { top: anchorY });
    const final = cards[cards.length - 1];
    const state = { arc: 0 };
    const positionCards = () => {
      const angle = -step * (cards.length - 1) * state.arc;
      const lift = Math.min(1, state.arc / 0.24) * Math.max(0, anchorY - height * .55);
      cards.forEach((card, index) => {
        const a = angle + index * step;
        gsap.set(card, {
          xPercent: -50, yPercent: -50,
          x: radius * Math.sin(a), y: radius * (1 - Math.cos(a)) - lift,
          rotation: a * 180 / Math.PI * .72, scale: 1 - Math.min(.13, Math.abs(a) * .15),
          autoAlpha: index === 0 || (state.arc > 0 && Math.abs(a) < 1.1) ? 1 : 0,
          zIndex: cards.length - index,
        });
      });
      const expand = gsap.utils.clamp(0, 1, (state.arc - 0.8) / 0.2);
      if (expand > 0) {
        const a = angle + (cards.length - 1) * step;
        const scale = Math.max((width + 4) / final.offsetWidth, (height + 4) / final.offsetHeight);
        gsap.set(final, {
          autoAlpha: 1, zIndex: 50,
          x: gsap.utils.interpolate(radius * Math.sin(a), 0, expand),
          y: gsap.utils.interpolate(radius * (1 - Math.cos(a)) - lift, height / 2 - anchorY, expand),
          rotation: a * 180 / Math.PI * .72 * (1 - expand),
          scale: gsap.utils.interpolate(1 - Math.min(.13, Math.abs(a) * .15), scale, expand),
        });
      }
      final.style.setProperty("--gpt-tour-blackout", String(expand));
      tours.style.setProperty("--gpt-tour-stage-blackout", String(gsap.utils.clamp(0, 1, (expand - .72) / .28)));
    };
    positionCards();
    const original = frame.getBoundingClientRect();
    const target = cards[0].getBoundingClientRect();
    const destination = {
      left: bounds.left + 20, top: bounds.top + Math.min(height * .3, target.top - bounds.top),
      width: width - 40, height: Math.min(height * .48, 390),
    };
    const map = (r: { left: number; top: number; width: number; height: number }) => ({
      x: r.left + r.width / 2 - original.left - original.width / 2,
      y: r.top + r.height / 2 - original.top - original.height / 2,
      scaleX: r.width / original.width, scaleY: r.height / original.height,
    });
    const planeWidth = Math.max(original.width, destination.width, target.width);
    const planeSize = { width: planeWidth, height: planeWidth * 0.75 };
    gsap.set(plane, {
      right: "auto", bottom: "auto", left: "50%", top: "50%", width: planeSize.width, height: planeSize.height,
      marginLeft: -planeSize.width / 2, marginTop: -planeSize.height / 2,
    });
    const bandFit = journeyImageFit(planeSize, original, { x: 0.68, y: 0.32 });
    const windowFit = journeyImageFit(planeSize, destination);
    const cardFit = journeyImageFit(planeSize, target);
    gsap.set(photo, { ...bandFit, transformOrigin: "right center" });
    gsap.set(frame, { transformOrigin: "center center" });
    const placements = labels.map((label, index) => {
      const transform = getComputedStyle(label.parentElement!).transform;
      return connectorPlacement(label.getBoundingClientRect(), slots[index].getBoundingClientRect(), new DOMMatrixReadOnly(transform === "none" ? undefined : transform));
    });
    gsap.set(media, { autoAlpha: 0, xPercent: (i: number) => i === 1 ? 12 : -12 });
    labels.forEach((label, i) => gsap.set(label, { ...placements[i], autoAlpha: 0, color: "#0B0B0B", transformOrigin: "center center" }));
    gsap.set(copies, { autoAlpha: 0, y: 14 });
    gsap.set(arrows, { autoAlpha: 0, y: -8 });
    // The heading is readable on arrival, so the stage never opens blank.
    gsap.set(intro, { autoAlpha: 1, y: 0 });
    gsap.set(promise, { autoAlpha: 0, yPercent: 100 });
    gsap.set(tours, { autoAlpha: 0 });
    gsap.set(toursCopy, { autoAlpha: 0, y: 18 });
    gsap.set(cards, { autoAlpha: 0 });
    const setPlaneScaleX = gsap.quickSetter(plane, "scaleX");
    const setPlaneScaleY = gsap.quickSetter(plane, "scaleY");
    const timeline = gsap.timeline({ paused: true, onUpdate: () => {
      // Invert the actual rendered frame scale, never interpolate reciprocals.
      const { scaleX, scaleY } = journeyCounterScale(Number(gsap.getProperty(frame, "scaleX")), Number(gsap.getProperty(frame, "scaleY")));
      setPlaneScaleX(scaleX);
      setPlaneScaleY(scaleY);
    } });
    labels.forEach((label, i) => {
      timeline.to(label, { autoAlpha: 1, duration: 0.025 }, 0.025 + i * 0.035);
      if (i < 2) timeline.to(arrows[i], { autoAlpha: 1, y: 0, duration: 0.02 }, 0.045 + i * 0.035);
      timeline.to(media[i], { autoAlpha: 1, xPercent: 0, duration: 0.075, ease: "power3.inOut" }, 0.14 + i * 0.015);
      timeline.to(label, { x: 0, y: 0, scale: 1, color: "#F6F3ED", duration: 0.09, ease: "power3.inOut" }, 0.14 + i * 0.015);
      timeline.to(copies[i], { autoAlpha: 1, y: 0, duration: 0.045 }, 0.2 + i * 0.015);
    });
    timeline.to(arrows, { autoAlpha: 0, duration: 0.025 }, 0.14);
    // Gone before the photographs arrive, so its copy never sits on one.
    timeline.to(intro, { autoAlpha: 0, y: -12, duration: 0.03 }, 0.125);
    timeline.to(promise, { autoAlpha: 1, yPercent: 0, duration: 0.045 }, 0.225);
    timeline.to([media[0], media[1]], { yPercent: -115, autoAlpha: 0, stagger: 0.01, duration: 0.07 }, 0.35);
    timeline.to([labels[0], labels[1], copies[0], copies[1]], { autoAlpha: 0, y: -20, duration: 0.04 }, 0.35);
    timeline.to(promise, { autoAlpha: 0, yPercent: -25, duration: 0.025 }, 0.33);
    timeline.to(frame, { ...map(destination), borderRadius: 12, duration: 0.07, ease: "power3.inOut" }, 0.36);
    timeline.to(photo, { ...windowFit, duration: 0.07, ease: "power3.inOut" }, 0.36);
    timeline.to([labels[2], copies[2], veil], { autoAlpha: 0, duration: 0.04 }, 0.365);
    timeline.set(tours, { autoAlpha: 1 }, 0.4);
    timeline.to(toursCopy, { autoAlpha: 1, y: 0, duration: 0.055 }, 0.44);
    timeline.to(frame, { ...map(target), duration: 0.065, ease: "power3.inOut" }, 0.43);
    timeline.to(photo, { ...cardFit, duration: 0.065, ease: "power3.inOut" }, 0.43);
    timeline.set(cards[0], { autoAlpha: 1 }, 0.495);
    timeline.to(frame, { autoAlpha: 0, duration: 0.008 }, 0.495);
    timeline.set(acts, { autoAlpha: 0 }, 0.51);
    timeline.to(toursCopy, { autoAlpha: 0, y: -15, duration: 0.04 }, 0.59);
    // The People section starts covering this stage at about 0.867.
    timeline.to(state, { arc: 1, duration: 0.28, ease: "none", onUpdate: positionCards }, 0.58);
    timeline.to({}, { duration: 0.14 }, 0.86);
    // The sticky stage releases at track height minus stage height. Use that
    // same distance even when the browser toolbar changes the live viewport.
    let frameRequest = 0;
    let lastProgress = -1;
    let lastFrame = 0;
    const readProgress = () => {
      const distance = track.offsetHeight - stage.offsetHeight;
      return gsap.utils.clamp(0, 1, -track.getBoundingClientRect().top / Math.max(1, distance));
    };
    const show = (progress: number) => {
      if (progress === lastProgress) return;
      lastProgress = progress;
      timeline.totalProgress(progress);
    };
    // iPhones deliver scroll positions in uneven steps during a flick. Ease
    // across them so the bands and cards glide instead of jumping.
    const render = (now: number) => {
      const elapsed = lastFrame ? Math.min(now - lastFrame, 48) : 16;
      lastFrame = now;
      const target = readProgress();
      const gap = target - lastProgress;
      const settled = Math.abs(gap) < 0.0004;
      show(settled ? target : lastProgress + gap * (1 - Math.exp(-elapsed / 90)));
      frameRequest = settled ? 0 : window.requestAnimationFrame(render);
      if (settled) lastFrame = 0;
    };
    const scheduleRender = () => {
      if (!frameRequest) frameRequest = window.requestAnimationFrame(render);
    };
    show(readProgress());
    window.addEventListener("scroll", scheduleRender, { passive: true });
    window.addEventListener("resize", scheduleRender);
    // A restored position is shown at once, never replayed.
    const restore = () => { window.cancelAnimationFrame(frameRequest); frameRequest = 0; lastFrame = 0; show(readProgress()); };
    window.addEventListener("gpt:scroll-restored", restore);
    stopRendering = () => {
      window.cancelAnimationFrame(frameRequest);
      window.removeEventListener("scroll", scheduleRender);
      window.removeEventListener("resize", scheduleRender);
      window.removeEventListener("gpt:scroll-restored", restore);
    };
  }, root);
  return () => {
    stopRendering();
    context.revert();
    prewarm.disconnect();
    tours.id = anchor.id;
    anchor.remove();
    finalCleanup(root);
  };
}

// Kept outside the timeline so custom properties are restored with the same ownership.
function finalCleanup(root: HTMLElement) {
  root.querySelector<HTMLElement>(".gpt-tours")?.style.removeProperty("--gpt-tour-stage-blackout");
  root.querySelectorAll<HTMLElement>(".gpt-tour-card").forEach(card => card.style.removeProperty("--gpt-tour-blackout"));
  delete root.dataset.mobileStory; delete root.dataset.motion;
}
