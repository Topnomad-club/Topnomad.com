"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { getImageProps } from "next/image";
import type { HumanReason } from "./gpt_humanReasonsData";

type MediaKind = "main" | "detail";

export type HumanReasonMediaHandle = {
  renderTransition: (
    from: HumanReason,
    to: HumanReason,
    progress: number,
    initial?: boolean,
  ) => void;
};

type HumanReasonMediaProps = {
  initialReason: HumanReason;
};

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function sourceFor(reason: HumanReason, kind: MediaKind) {
  return kind === "main" ? reason.mainImage : reason.detailImage;
}

const imagePropsCache = new Map<string, ReturnType<typeof getImageProps>["props"]>();
function mediaProps(source: string, kind: MediaKind = "main", mobile = false) {
  // The phone aperture is portrait, while these source photographs are 3:2.
  // Request enough pixels for cover-by-height, not just its narrower CSS width.
  const sizes = mobile ? "(max-width: 780px) max(100vw, min(93svh, 56rem)), 1px" : kind === "main"
    ? "(max-width: 780px) 1px, 52vw" : "(max-width: 780px) 1px, 24vw";
  const key = source + sizes;
  let props = imagePropsCache.get(key);
  if (!props) {
    props = getImageProps({ src: source, alt: "", width: 1400, height: 1000, sizes, quality: 78, loading: "lazy" }).props;
    imagePropsCache.set(key, props);
  }
  return props;
}

type StripField = {
  semantic: HTMLImageElement;
  layer: HTMLElement;
  strips: { strip: HTMLElement; image: HTMLImageElement | null }[];
  state?: string;
};
const stripFields = new WeakMap<HTMLElement, StripField>();

function setSource(image: HTMLImageElement, source: string, kind: MediaKind) {
  if (image.dataset.source === source) return;
  const props = mediaProps(source, kind);
  image.sizes = props.sizes ?? "";
  image.srcset = props.srcSet ?? "";
  image.src = props.src;
  image.dataset.source = source;
}

function altFor(reason: HumanReason, kind: MediaKind) {
  return kind === "main" ? reason.mainAlt : reason.detailAlt;
}

function positionFor(reason: HumanReason, kind: MediaKind) {
  return kind === "main" ? reason.mainPosition : reason.detailPosition;
}

function updateStripField(
  field: HTMLElement,
  from: HumanReason,
  to: HumanReason,
  progress: number,
  kind: MediaKind,
  initial: boolean,
) {
  let cached = stripFields.get(field);
  if (!cached) {
    const semantic = field.querySelector<HTMLImageElement>(".gpt-hr-semantic");
    const layer = field.querySelector<HTMLElement>(".gpt-hr-strips");
    if (!semantic || !layer) return;
    cached = {
      semantic, layer,
      strips: Array.from(field.querySelectorAll<HTMLElement>(".gpt-hr-strip"))
        .map(strip => ({ strip, image: strip.querySelector<HTMLImageElement>("img") })),
    };
    stripFields.set(field, cached);
  }
  const { semantic, layer: stripLayer, strips } = cached;

  const p = clamp(progress);
  const incomingSource = sourceFor(to, kind);
  const state = `${sourceFor(from, kind)}:${incomingSource}:${p}:${initial}`;
  if (cached.state === state) return;
  cached.state = state;
  const stableReason = p >= 0.999 ? to : from;
  setSource(semantic, sourceFor(stableReason, kind), kind);
  semantic.alt = altFor(stableReason, kind);
  semantic.style.objectPosition = positionFor(stableReason, kind) ?? "center center";
  semantic.style.opacity = initial && p < 0.999 ? "0" : "1";
  stripLayer.style.opacity = p >= 0.999 ? "0" : "1";

  strips.forEach(({ strip, image }, index) => {
    if (!image) return;
    setSource(image, incomingSource, kind);
    image.style.objectPosition = positionFor(to, kind) ?? "center center";

    const delay = (index / Math.max(1, strips.length - 1)) * 0.32;
    const local = clamp((p - delay) / 0.68);
    strip.style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;
    image.style.transform = `scale(${1.14 - local * 0.14})`;
  });
}

const HumanReasonMedia = forwardRef<HumanReasonMediaHandle, HumanReasonMediaProps>(
  function HumanReasonMedia({ initialReason }, ref) {
    const mainRef = useRef<HTMLDivElement>(null);
    const detailRef = useRef<HTMLDivElement>(null);
    const mainStrips = useMemo(() => Array.from({ length: 18 }, (_, index) => index), []);
    const detailStrips = useMemo(() => Array.from({ length: 12 }, (_, index) => index), []);

    useImperativeHandle(ref, () => ({
      renderTransition(from, to, progress, initial = false) {
        if (mainRef.current) {
          updateStripField(mainRef.current, from, to, progress, "main", initial);
        }
        if (detailRef.current) {
          const delayedProgress = clamp((progress - 0.14) / 0.86);
          updateStripField(detailRef.current, from, to, delayedProgress, "detail", initial);
        }
      },
    }), []);

    return (
      <div className="gpt-hr-media" aria-live="polite">
        <div className="gpt-hr-main-media" ref={mainRef}>
          <img
            {...mediaProps(initialReason.mainImage)}
            className="gpt-hr-semantic"
            src={mediaProps(initialReason.mainImage).src}
            data-source={initialReason.mainImage}
            alt={initialReason.mainAlt}
            style={{ objectPosition: initialReason.mainPosition }}
          />
          <div className="gpt-hr-strips" aria-hidden="true">
            {mainStrips.map((index) => (
              <span className="gpt-hr-strip" style={{ "--gpt-strip-i": index } as CSSProperties} key={index}>
                <img {...mediaProps(initialReason.mainImage)} src={mediaProps(initialReason.mainImage).src} data-source={initialReason.mainImage} alt="" />
              </span>
            ))}
          </div>
        </div>

        <div className="gpt-hr-detail-media" ref={detailRef}>
          <img
            {...mediaProps(initialReason.detailImage, "detail")}
            className="gpt-hr-semantic"
            src={mediaProps(initialReason.detailImage, "detail").src}
            data-source={initialReason.detailImage}
            alt={initialReason.detailAlt}
            style={{ objectPosition: initialReason.detailPosition }}
          />
          <div className="gpt-hr-strips" aria-hidden="true">
            {detailStrips.map((index) => (
              <span className="gpt-hr-strip" style={{ "--gpt-strip-i": index } as CSSProperties} key={index}>
                <img {...mediaProps(initialReason.detailImage, "detail")} src={mediaProps(initialReason.detailImage, "detail").src} data-source={initialReason.detailImage} alt="" />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  },
);

type MobileVenetianImageProps = {
  reason: HumanReason;
  immediate?: boolean;
  active?: boolean;
};

export function MobileVenetianImage({ reason, immediate = false, active }: MobileVenetianImageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hasRevealed = useRef(false);
  const strips = useMemo(() => Array.from({ length: 9 }, (_, index) => index), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || immediate || active === false || hasRevealed.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const semantic = root.querySelector<HTMLElement>(".gpt-hr-mobile-semantic");
    const stripElements = Array.from(root.querySelectorAll<HTMLElement>(".gpt-hr-strip"));
    const stripImages = Array.from(root.querySelectorAll<HTMLElement>(".gpt-hr-strip img"));
    if (!semantic || stripElements.length === 0) return;

    let timeline: gsap.core.Timeline | null = null;
    const reveal = () => {
      if (hasRevealed.current) return;
      observer.disconnect();

      gsap.set(semantic, { opacity: 0 });
      gsap.set(stripElements, { display: "block", clipPath: "inset(0 100% 0 0)" });
      gsap.set(stripImages, { scale: 1.12 });

      timeline = gsap.timeline({
        onComplete: () => {
          hasRevealed.current = true;
          gsap.set(semantic, { opacity: 1 });
          gsap.set(stripElements, { display: "none" });
        },
      });
      timeline.to(stripElements, {
        clipPath: "inset(0 0% 0 0)",
        duration: 0.72,
        stagger: 0.035,
        ease: "power3.out",
      });
      timeline.to(stripImages, {
        scale: 1,
        duration: 0.8,
        stagger: 0.025,
        ease: "power3.out",
      }, 0);
    };
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) reveal(); }, { threshold: 0.18 });
    if (active === true) reveal(); else observer.observe(root);

    return () => {
      observer.disconnect();
      timeline?.kill();
      if (!hasRevealed.current) {
        gsap.set(semantic, { clearProps: "opacity" });
        gsap.set(stripElements, { clearProps: "display,clipPath" });
        gsap.set(stripImages, { clearProps: "transform" });
      }
    };
  }, [immediate, active]);

  return (
    <div className="gpt-hr-mobile-media" ref={rootRef}>
      <img
        {...mediaProps(reason.mainImage, "main", true)}
        className="gpt-hr-mobile-semantic"
        src={mediaProps(reason.mainImage, "main", true).src}
        alt={reason.mainAlt}
        style={{ objectPosition: reason.mainPosition }}
      />
      {!immediate && active !== false && (
        <div className="gpt-hr-strips" aria-hidden="true">
          {strips.map((index) => (
            <span className="gpt-hr-strip" style={{ "--gpt-strip-i": index } as CSSProperties} key={index}>
              <img {...mediaProps(reason.mainImage, "main", true)} src={mediaProps(reason.mainImage, "main", true).src} alt="" style={{ objectPosition: reason.mainPosition }} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default HumanReasonMedia;
