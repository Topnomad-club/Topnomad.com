"use client";

import { useLayoutEffect, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import JourneyActsSection from "./gpt_JourneyActsSection";
import CuratedToursSection from "./gpt_CuratedToursSection";
import { TOUR_CARDS, THERE_PHOTO } from "./gpt_journeyToursData";
import { connectorPlacement } from "./gpt_journeyConnector";
import { journeyImageFit, journeyCounterScale } from "./gpt_journeyImageFit";
import { buildMobileJourneyStory } from "./gpt_mobileJourneyStory";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

function mapRect(from: RectLike, to: RectLike) {
  const scaleX = to.width / from.width;
  const scaleY = to.height / from.height;
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top + to.height / 2 - (from.top + from.height / 2);
  return { x, y, scaleX, scaleY };
}

function waitForFonts(): Promise<void> {
  const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
  if (!fonts) return Promise.resolve();
  return Promise.race([
    fonts.ready.then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, 1500)),
  ]);
}

type Teardown = () => void;

/**
 * Builds the desktop pinned scene: measurement, initial states and
 * the single scrubbed master timeline. Returns a teardown function
 * that kills exactly the ScrollTrigger and timeline this call
 * created, nothing else.
 */
async function buildDesktop(
  root: HTMLElement,
  stage: HTMLDivElement,
  track: HTMLDivElement,
  isCurrent: () => boolean = () => true,
): Promise<Teardown | null> {
  await waitForFonts();
  // Frames have explicit CSS dimensions. Image pixels are not needed to measure
  // their geometry; waiting for all lazy tour images delays every home return.
  if (!root.isConnected || !isCurrent()) return null;

  const bands = Array.from(stage.querySelectorAll<HTMLElement>(".gpt-band"));
  const bandMedia = bands.map((b) => b.querySelector<HTMLElement>(".gpt-band-media"));
  const bandCopy = bands.map((b) => b.querySelector<HTMLElement>(".gpt-band-copy"));
  const bandLabelI = bands.map((b) => b.querySelector<HTMLElement>(".gpt-band-label-i"));
  const thereFrame = stage.querySelector<HTMLElement>("[data-there-frame]");
  const thereImgwrap = stage.querySelector<HTMLElement>(".gpt-there-imgwrap");
  const therePhoto = thereImgwrap?.querySelector<HTMLElement>(".gpt-band-photo-expanded");
  const thereScrim = thereFrame?.querySelector<HTMLElement>(".gpt-band-scrim");
  const connectorSlots = Array.from(stage.querySelectorAll<HTMLElement>(".gpt-connector-slot"));
  const connectorArrowLines = Array.from(
    stage.querySelectorAll<SVGPathElement>(".gpt-connector-arrow-line"),
  );
  // The whole SVG, so the arrowhead travels with its line. Animating
  // only the line leaves the head painted as a stray ">" glyph before
  // the statement arrives and after the bands separate.
  const connectorArrows = Array.from(
    stage.querySelectorAll<SVGElement>(".gpt-connector-arrow"),
  );
  const introHeading = stage.querySelector<HTMLElement>("#gpt-acts-title .gpt-rise-i");
  const introLede = stage.querySelector<HTMLElement>(".gpt-acts-lede .gpt-rise-i");
  const introBlock = stage.querySelector<HTMLElement>(".gpt-acts-intro");
  const promiseLine = stage.querySelector<HTMLElement>(".gpt-acts-promise .gpt-rise-i");
  const actsSection = stage.querySelector<HTMLElement>(".gpt-acts");
  const toursSection = stage.querySelector<HTMLElement>(".gpt-tours");
  const tourCards = Array.from(stage.querySelectorAll<HTMLElement>(".gpt-tour-card"));
  const finalTourCard = tourCards.at(-1);
  const finalTourMedia = finalTourCard?.querySelector<HTMLElement>(".gpt-tour-media-final");
  const toursHeading = stage.querySelector<HTMLElement>("#gpt-tours-title .gpt-rise-i");
  const toursCopy = stage.querySelector<HTMLElement>(".gpt-tours-copy");
  const toursActions = stage.querySelector<HTMLElement>(".gpt-tours-actions");

  if (
    bands.length !== 3 ||
    !thereFrame ||
    !thereImgwrap ||
    !therePhoto ||
    !thereScrim ||
    tourCards.length !== TOUR_CARDS.length ||
    bandMedia.some((el) => !el) ||
    bandCopy.some((el) => !el) ||
    bandLabelI.some((el) => !el) ||
    connectorSlots.length !== 3 ||
    connectorArrowLines.length !== 2 ||
    !introHeading ||
    !introLede ||
    !introBlock ||
    !promiseLine ||
    !actsSection ||
    !toursSection ||
    !finalTourCard ||
    !finalTourMedia ||
    !toursHeading ||
    !toursCopy ||
    !toursActions
  ) {
    return null;
  }

  const expandingTourCard = finalTourCard as HTMLElement;
  const expandingTourMedia = finalTourMedia as HTMLElement;
  const toursElement = toursSection as HTMLElement;

  const media = bandMedia as HTMLElement[];
  const copy = bandCopy as HTMLElement[];
  const labelI = bandLabelI as HTMLElement[];

  // Measure at transform identity so rects reflect true natural layout.
  gsap.set([...media, ...copy, ...labelI, thereFrame, thereImgwrap, therePhoto, ...tourCards], {
    clearProps: "transform",
  });
  gsap.set(thereScrim, { clearProps: "opacity" });

  // Flip on the pinned-scene CSS before measuring so rects reflect the
  // sticky/absolute layout the animation will actually run inside.
  root.dataset.motion = "on";
  void stage.offsetHeight;

  const stageRect = stage.getBoundingClientRect();
  const stageW = stageRect.width;
  const stageH = stageRect.height;

  const slotRects = connectorSlots.map((el) => el.getBoundingClientRect());
  const labelHomeRects = labelI.map((el) => el.getBoundingClientRect());
  const mediaRects = media.map((el) => el.getBoundingClientRect());

  // Seed the cards with the reference template's actual circular
  // geometry before card zero is measured. This makes the Section 03
  // shared-element target identical to Section 04's first rendered
  // frame, so THERE cannot jump when ownership changes hands.
  const R = stageW < 1000 ? 800 : 1250;
  const STEP = 0.45;
  // Card zero begins visibly at the right edge rather than fully
  // off-canvas: Section 03 has just handed the viewer this exact
  // image, so continuity takes precedence over the reference demo's
  // empty opening beat.
  const START_ANGLE = 0.35;
  const END_ANGLE = -2.15;
  tourCards.forEach((card, i) => {
    // The template creates its DOM in reverse image order. Our DOM
    // remains semantic (inherited card first), so subsequent cards
    // use the opposite angular offset to enter from the right in the
    // same visual order instead of beginning permanently offscreen.
    const angle = START_ANGLE + i * STEP;
    gsap.set(card, {
      xPercent: -50,
      yPercent: -50,
      x: R * Math.sin(angle),
      y: R * (1 - Math.cos(angle)),
      rotation: (angle * 180) / Math.PI,
      scaleX: 1,
      scaleY: 1,
      transformOrigin: "center center",
    });
  });
  const thereCardRect = tourCards[0].getBoundingClientRect();

  const destWidth = Math.min(1180, stageW * 0.88);
  const destHeight = stageH * 0.76;
  const destWindow: RectLike = {
    left: stageRect.left + (stageW - destWidth) / 2,
    top: stageRect.top + (stageH - destHeight) / 2 - stageH * 0.02,
    width: destWidth,
    height: destHeight,
  };

  const thereBandRect = mediaRects[2];
  const toDest = mapRect(thereBandRect, destWindow);
  const toCard = mapRect(thereBandRect, thereCardRect);

  const unionW = Math.max(thereBandRect.width, destWindow.width, thereCardRect.width);
  // Use the full master's native aspect, not the band's shallow crop.
  // Uniform photo scaling opens real scenery above/below the resting view.
  const unionH = unionW * THERE_PHOTO.height / THERE_PHOTO.width;
  thereImgwrap.style.setProperty("--gpt-there-union-w", `${unionW}px`);
  thereImgwrap.style.setProperty("--gpt-there-union-h", `${unionH}px`);
  const photoPlane = { width: unionW, height: unionH };
  const bandPhotoFit = journeyImageFit(photoPlane, thereBandRect, THERE_PHOTO.position, THERE_PHOTO.crop);
  const destinationPhotoFit = journeyImageFit(photoPlane, destWindow, THERE_PHOTO.position);
  const cardPhotoFit = journeyImageFit(photoPlane, thereCardRect, THERE_PHOTO.position);

  const expandedTourWidth = Math.max(320, stageW - 64);
  const expandedTourHeight = Math.max(320, stageH - 64);

  const ENTER_SIGN: Record<number, number> = { 0: -1, 1: 1, 2: -1 }; // before, between, there

  const labelDeltas = labelI.map((el, i) => {
    const transform = getComputedStyle(el.parentElement!).transform;
    const matrix = new DOMMatrixReadOnly(transform === "none" ? undefined : transform);
    return connectorPlacement(labelHomeRects[i], slotRects[i], matrix);
  });

  // --- Initial states (t = 0 of the master progress) -------------
  // .gpt-band-text is never translated or faded: it is the ancestor
  // of the band label, and the label must stay independently visible
  // (it is driven by the connector-beat tween) and exactly at its
  // measured delta (no ancestor transform may be compounded into it).
  // The trailing entrance lives on .gpt-band-copy only, which is a
  // sibling of the label, not an ancestor.
  gsap.set(media, {
    xPercent: (i: number) => ENTER_SIGN[i] * 110,
  });
  gsap.set(copy, {
    opacity: 0,
    xPercent: (i: number) => ENTER_SIGN[i] * 12,
  });
  labelI.forEach((el, i) => {
    gsap.set(el, {
      x: labelDeltas[i].x,
      y: labelDeltas[i].y + 12,
      scale: labelDeltas[i].scale,
      opacity: 0,
      transformOrigin: "center center",
    });
  });
  gsap.set([introHeading, introLede], { yPercent: 110 });
  gsap.set(promiseLine, { yPercent: 110 });
  gsap.set(connectorArrowLines, {
    strokeDasharray: 112,
    strokeDashoffset: 112,
  });
  gsap.set(connectorArrows, { opacity: 0 });
  gsap.set(thereFrame, { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: "center center" });
  // Centring is done with margins in CSS, so GSAP sets scale only.
  gsap.set(thereImgwrap, { scaleX: 1, scaleY: 1 });
  // Match the static panorama exactly, including object-position. The
  // expanded source contains those exact pixels plus scenery outside them.
  gsap.set(therePhoto, {
    ...bandPhotoFit,
    x: 0,
    y: 0,
    transformOrigin: "right center",
  });
  gsap.set(tourCards, { autoAlpha: 0 });
  // Reset opacity as well as position. The mobile reveal owns opacity,
  // so a live mobile-to-desktop resize would otherwise leave these
  // lines invisible even though the desktop timeline has settled.
  gsap.set(toursHeading, { yPercent: 110, opacity: 1 });
  gsap.set(toursCopy, { autoAlpha: 0 });
  gsap.set(toursActions, { autoAlpha: 1 });

  const tourMotion = { progress: 0 };
  // Use the card's untransformed layout box, not a rotated bounding
  // rectangle, so the final destination lands at the exact viewport
  // inset instead of stopping visibly short.
  const expandedScaleX = expandedTourWidth / expandingTourCard.offsetWidth;
  const expandedScaleY = expandedTourHeight / expandingTourCard.offsetHeight;

  function positionTourCards(p: number) {
    const baseAngle = gsap.utils.interpolate(START_ANGLE, END_ANGLE, p);

    for (let i = 0; i < tourCards.length; i += 1) {
      const a = baseAngle + i * STEP;
      gsap.set(tourCards[i], {
        xPercent: -50,
        yPercent: -50,
        x: R * Math.sin(a),
        y: R * (1 - Math.cos(a)),
        rotation: (a * 180) / Math.PI,
        scale: 1,
        zIndex: tourCards.length - i,
        transformOrigin: "center center",
      });
    }

    // The inherited first photograph introduces the section but never
    // expands over the other journeys. Only the fifth and final card
    // becomes the destination frame, after all five have crossed the arc.
    const finalIndex = tourCards.length - 1;
    const finalAngle = baseAngle + finalIndex * STEP;
    const finalArcX = R * Math.sin(finalAngle);
    const finalArcY = R * (1 - Math.cos(finalAngle));
    const finalArcRotation = (finalAngle * 180) / Math.PI;
    const expandProgress = gsap.utils.clamp(0, 1, (p - 0.82) / 0.18);
    const finalScaleX = gsap.utils.interpolate(1, expandedScaleX, expandProgress);
    const finalScaleY = gsap.utils.interpolate(1, expandedScaleY, expandProgress);

    gsap.set(expandingTourCard, {
      xPercent: -50,
      yPercent: -50,
      x: gsap.utils.interpolate(finalArcX, 0, expandProgress),
      y: gsap.utils.interpolate(finalArcY, 0, expandProgress),
      rotation: gsap.utils.interpolate(finalArcRotation, 0, expandProgress),
      scaleX: finalScaleX,
      scaleY: finalScaleY,
      borderRadius: `${gsap.utils.interpolate(10, 20 / finalScaleX, expandProgress)}px / ${gsap.utils.interpolate(10, 20 / finalScaleY, expandProgress)}px`,
      zIndex: 40,
      transformOrigin: "center center",
    });
    expandingTourCard.style.setProperty(
      "--gpt-tour-blackout",
      String(gsap.utils.clamp(0, 1, (expandProgress - 0.58) / 0.42)),
    );
    toursElement.style.setProperty(
      "--gpt-tour-stage-blackout",
      String(gsap.utils.clamp(0, 1, (expandProgress - 0.66) / 0.34)),
    );
    // Keep the photograph attached to its card. Counter-scaling the
    // media independently exposes the cream card surface during the
    // expansion and reads as a different, blank card growing over the
    // gallery. The final photograph and its frame must expand together.
    gsap.set(expandingTourMedia, { clearProps: "transform" });
  }
  positionTourCards(0);

  // --- Master timeline --------------------------------------------
  const counterScaleX = gsap.quickSetter(thereImgwrap, "scaleX");
  const counterScaleY = gsap.quickSetter(thereImgwrap, "scaleY");
  const tl = gsap.timeline({
    paused: true,
    onUpdate: () => {
      // Derive the inverse AFTER the frame tweens render, including
      // reverse scroll and direct seeks. Interpolating inverse endpoints
      // independently stretches the image in the middle of the morph.
      const inverse = journeyCounterScale(
        Number(gsap.getProperty(thereFrame, "scaleX")),
        Number(gsap.getProperty(thereFrame, "scaleY")),
      );
      counterScaleX(inverse.scaleX);
      counterScaleY(inverse.scaleY);
    },
  });

  // Section 03 keeps the same physical scroll duration it had in the
  // original 740svh track. Its normalized range is compressed because
  // Section 04 now receives a full template-style arc and expansion phase.
  tl.to([introHeading, introLede], {
    yPercent: 0,
    duration: 0.067,
    stagger: 0.009,
    ease: "power4.out",
  }, 0.037);

  // Connected statement.
  labelI.forEach((el, i) => {
    const start = 0.096 + i * 0.034;
    tl.to(el, { opacity: 1, y: labelDeltas[i].y, duration: 0.026, ease: "power3.out" }, start);
    if (i < 2) {
      tl.set(connectorArrows[i], { opacity: 1 }, start + 0.02);
      tl.to(
        connectorArrowLines[i],
        { strokeDashoffset: 0, duration: 0.023, ease: "power2.inOut" },
        start + 0.02,
      );
    }
  });

  // Separation into the three bands.
  [0, 1, 2].forEach((i) => {
    const start = 0.224 + i * 0.008;
    tl.to(media[i], { xPercent: 0, duration: 0.075, ease: "power2.inOut" }, start);
    tl.to(
      copy[i],
      { opacity: 1, xPercent: 0, duration: 0.075, ease: "power3.out" },
      start + 0.007,
    );
    tl.to(
      labelI[i],
      { x: 0, y: 0, scale: 1, duration: 0.075, ease: "power2.inOut" },
      start,
    );
  });
  tl.to(connectorArrows, { opacity: 0, duration: 0.018, ease: "power2.out" }, 0.218);

  // 0.322 - 0.385 settled reading beat: intentionally empty.

  tl.to(promiseLine, { yPercent: 0, duration: 0.052, ease: "power3.out" }, 0.385);

  // Section 03 departure.
  tl.to(media[0], { yPercent: -118, duration: 0.074, ease: "power2.inOut" }, 0.444);
  tl.to(
    media[0],
    { clipPath: "inset(0% 0% 100% 0%)", duration: 0.074, ease: "power2.inOut" },
    0.444,
  );
  tl.to(copy[0], { opacity: 0, yPercent: -118, duration: 0.074, ease: "power2.inOut" }, 0.444);
  tl.to(labelI[0], { opacity: 0, yPercent: -118, duration: 0.074, ease: "power2.inOut" }, 0.444);

  tl.to(media[1], { yPercent: -104, duration: 0.074, ease: "power2.inOut" }, 0.459);
  tl.to(
    media[1],
    { clipPath: "inset(0% 0% 100% 0%)", duration: 0.074, ease: "power2.inOut" },
    0.459,
  );
  tl.to(copy[1], { opacity: 0, yPercent: -104, duration: 0.074, ease: "power2.inOut" }, 0.459);
  tl.to(labelI[1], { opacity: 0, yPercent: -104, duration: 0.074, ease: "power2.inOut" }, 0.459);

  tl.to(
    thereFrame,
    { x: toDest.x, y: toDest.y, scaleX: toDest.scaleX, scaleY: toDest.scaleY, duration: 0.104, ease: "power2.inOut" },
    0.444,
  );
  // Open the fitted band photograph into the inherited image plane.
  // Outer frame/counter-scale mechanics and the arc remain unchanged.
  tl.to(therePhoto, { ...destinationPhotoFit, duration: 0.104, ease: "power2.inOut" }, 0.444);
  tl.to(thereScrim, { opacity: 0, duration: 0.104, ease: "power2.inOut" }, 0.444);
  tl.to(introBlock, { opacity: 0, duration: 0.059, ease: "power2.out" }, 0.444);

  // THERE becomes card zero without breaking image continuity.
  tl.to(
    thereFrame,
    { x: toCard.x, y: toCard.y, scaleX: toCard.scaleX, scaleY: toCard.scaleY, duration: 0.067, ease: "power2.inOut" },
    0.548,
  );
  tl.to(therePhoto, { ...cardPhotoFit, duration: 0.067, ease: "power2.inOut" }, 0.548);
  tl.to(
    thereFrame,
    { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", duration: 0.067, ease: "power2.inOut" },
    0.548,
  );
  tl.set(thereFrame, { borderRadius: `${10 / toCard.scaleX}px / ${10 / toCard.scaleY}px` }, 0.615);
  tl.to([labelI[2], copy[2]], { opacity: 0, duration: 0.052, ease: "power2.out" }, 0.548);
  tl.to(promiseLine, { yPercent: -110, opacity: 0, duration: 0.052, ease: "power2.out" }, 0.548);

  // Section 04 takes over. Card zero is a pixel-aligned copy of THERE;
  // the crossfade happens only after the shared frame reaches its target.
  // Hold the inherited THERE card on its own first. The remaining
  // four photographs are introduced only after viewers have read the
  // section title and recognised the image carried out of Section 03.
  tl.set(tourCards[0], { autoAlpha: 1 }, 0.615);
  tl.to(thereFrame, { autoAlpha: 0, duration: 0.012, ease: "none" }, 0.615);
  tl.to(toursCopy, { autoAlpha: 1, duration: 0.035, ease: "power2.out" }, 0.615);
  tl.to(toursHeading, {
    yPercent: 0,
    duration: 0.045,
    ease: "power4.out",
  }, 0.62);

  // Exact template mechanism: every image advances by a shared base
  // angle on a circular arc. After all five have crossed the field,
  // the final card expands into the destination frame.
  tl.set(tourCards.slice(1), { autoAlpha: 1 }, 0.71);
  tl.to(tourMotion, {
    progress: 1,
    duration: 0.29,
    ease: "none",
    onUpdate: () => positionTourCards(tourMotion.progress),
  }, 0.71);
  tl.to(toursCopy, { autoAlpha: 0, duration: 0.06, ease: "power2.out" }, 0.94);
  // Reserve one final viewport after the photograph has fully expanded
  // and blacked out. Section 05 overlaps this hold and owns the reveal,
  // so the outgoing card never competes with incoming copy.
  const handoffHold = { progress: 0 };
  tl.to(handoffHold, { progress: 1, duration: 0.11, ease: "none" }, 1);

  const trigger = ScrollTrigger.create({
    trigger: track,
    start: "top top",
    end: "bottom bottom",
    scrub: 0.18,
    animation: tl,
    onRefresh: (self) => { tl.totalProgress(self.progress); },
    // Deliberately NOT invalidateOnRefresh. Every value in this
    // timeline is precomputed from measured rects, and the timeline
    // owns the transforms it animates. Invalidating on refresh makes
    // GSAP re-record each tween's "from" value off the element's
    // current mid-scroll state, which permanently freezes bands
    // offscreen and strands the labels. Resize is handled by a full
    // measured rebuild instead.
  });

  ScrollTrigger.refresh();

  // A route return must render the saved frame immediately, not catch up behind the cover.
  const restoreFrame = () => {
    trigger.getTween()?.progress(1);
    tl.totalProgress(trigger.progress);
  };
  window.addEventListener("gpt:scroll-restored", restoreFrame);

  return () => {
    window.removeEventListener("gpt:scroll-restored", restoreFrame);
    trigger.kill();
    tl.kill();
    gsap.set(therePhoto, { clearProps: "transform,transformOrigin" });
    gsap.set(thereScrim, { clearProps: "opacity" });
    gsap.set([
      ...media, ...copy, ...labelI, thereFrame, thereImgwrap, ...tourCards,
      introHeading, introLede, introBlock, promiseLine, ...connectorArrows,
      ...connectorArrowLines, toursHeading, toursCopy, toursActions,
    ], { clearProps: "all" });
    toursElement.style.removeProperty("--gpt-tour-stage-blackout");
    delete root.dataset.motion;
  };
}

/**
 * Mobile branch: two deliberately composed chapters. Section 03 uses
 * a short vertical version of the desktop object-identity sequence;
 * Section 04 keeps the reference template's polar arc in a phone-sized
 * pinned range. Reduced motion never enters this branch.
 */
async function buildMobile(root: HTMLElement, isCurrent: () => boolean = () => true): Promise<Teardown | null> {
  await waitForFonts();
  if (!root.isConnected || !isCurrent()) return null;
  return buildMobileJourneyStory(root);
}

export default function JourneyToursExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const actsRef = useRef<HTMLElement>(null);
  const toursRef = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    gsap.registerPlugin(ScrollTrigger);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia(root);

      mm.add("(min-width: 781px) and (prefers-reduced-motion: no-preference)", () => {
        let cancelled = false;
        let teardown: Teardown | null = null;
        let generation = 0;
        let viewportWidth = window.innerWidth;

        const rebuild = () => {
          const currentGeneration = ++generation;
          teardown?.();
          teardown = null;
          void buildDesktop(root, stage, track, () => !cancelled && currentGeneration === generation).then((result) => {
            if (cancelled || currentGeneration !== generation) {
              result?.();
              return;
            }
            teardown = result;
          });
        };

        rebuild();

        const onResize = () => {
          if (window.matchMedia("(pointer: coarse)").matches && window.innerWidth === viewportWidth) return;
          viewportWidth = window.innerWidth;
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(rebuild, 220);
        };
        window.addEventListener("resize", onResize);

        return () => {
          cancelled = true;
          window.removeEventListener("resize", onResize);
          clearTimeout(resizeTimer);
          teardown?.();
        };
      });

      mm.add("(max-width: 780px) and (prefers-reduced-motion: no-preference)", () => {
        // Decide the short-screen fallback on entry. A collapsing URL bar must
        // not switch the entire story between enhanced and document layouts.
        if (window.innerHeight < 600) return;
        let cancelled = false;
        let teardown: Teardown | null = null;
        let generation = 0;
        let viewportWidth = window.innerWidth;
        let mobileResizeTimer: ReturnType<typeof setTimeout> | undefined;
        const rebuild = () => {
          const currentGeneration = ++generation;
          teardown?.();
          teardown = null;
          void buildMobile(root, () => !cancelled && currentGeneration === generation).then(result => {
            if (cancelled || currentGeneration !== generation) { result?.(); return; }
            teardown = result;
          });
        };
        rebuild();
        const onResize = () => {
          // svh stages stay stable as mobile browser chrome changes height.
          if (window.innerWidth === viewportWidth) return;
          viewportWidth = window.innerWidth;
          clearTimeout(mobileResizeTimer);
          mobileResizeTimer = setTimeout(rebuild, 220);
        };
        window.addEventListener("resize", onResize);

        return () => {
          cancelled = true;
          clearTimeout(mobileResizeTimer);
          window.removeEventListener("resize", onResize);
          teardown?.();
        };
      });

      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="gpt-jt-root">
      <div className="gpt-jt-track" ref={trackRef}>
        <div className="gpt-jt-stage" ref={stageRef}>
          <JourneyActsSection ref={actsRef} />
          <CuratedToursSection ref={toursRef} />
        </div>
      </div>
    </div>
  );
}
