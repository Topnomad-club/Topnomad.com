"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createHeroDestructionRenderer } from "./gpt_heroDestructionWebGL";
import { sectionHandoffState } from "./gpt_sectionHandoffState";
import styles from "./gpt_SectionHandoffs.module.css";

const boundaries = [
  { id: "people-to-process", outgoing: ".gpt-hr", incoming: ".gpt-process" },
  { id: "standard-to-faq", outgoing: "#top-nomad-standard", incoming: "#faq" },
] as const;

export default function SectionHandoffs() {
  const [mounted, setMounted] = useState(false);
  const layersRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const layers = layersRef.current;
    if (!mounted || !layers) return;
    gsap.registerPlugin(ScrollTrigger);
    let disposed = false;
    let context: gsap.Context | undefined;
    void document.fonts.ready.then(() => {
      if (disposed) return;
      context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add({ motion: "(prefers-reduced-motion: no-preference)", compactTrust: "(max-width: 780px)" }, match => {
          if (!match.conditions?.motion) return;
          const cleanups: (() => void)[] = [];
          boundaries.forEach((boundary, index) => {
            // A compact Trust chapter can be fully on screen when FAQ first
            // enters. A viewport-wide cover here would erase unread content.
            if (match.conditions?.compactTrust) return;
            const outgoing = document.querySelector<HTMLElement>(boundary.outgoing);
            const incoming = document.querySelector<HTMLElement>(boundary.incoming);
            const layer = layers.children[index] as HTMLElement;
            const canvas = layer.querySelector("canvas")!;
            const fallback = layer.querySelector<HTMLElement>("[data-handoff-fallback]")!;
            if (!outgoing || !incoming) return;
            const originalOpacity = outgoing.style.opacity;
            let renderer: ReturnType<typeof createHeroDestructionRenderer> | undefined;
            try {
              renderer = createHeroDestructionRenderer(canvas, "#f6f3ed", { continuous: false, pixelRatioCap: 1.25 });
            } catch { /* A finite cream wipe remains usable without WebGL. */ }
            const useFallback = () => {
              layer.dataset.renderer = "css";
              renderer?.destroy(); renderer = undefined;
            };
            layer.dataset.renderer = renderer?.isReady() ? "webgl" : "css";
            const onContextLost = (event: Event) => { event.preventDefault(); useFallback(); };
            canvas.addEventListener("webglcontextlost", onContextLost);
            const apply = (progress: number) => {
              const state = sectionHandoffState(progress);
              layer.style.visibility = state.active ? "visible" : "hidden";
              layer.style.opacity = String(state.coverOpacity);
              outgoing.style.opacity = state.outgoingOpacity === 1 ? originalOpacity : String(state.outgoingOpacity);
              fallback.style.clipPath = `inset(${(1 - state.cover) * 100}% 0 0 0)`;
              // A skipped/fast scroll always reaches the complete static state.
              if (state.active) renderer?.setProgress(state.shaderProgress);
            };
            let trigger: ScrollTrigger | undefined;
            try {
              trigger = ScrollTrigger.create({
                id: `gpt-handoff-${boundary.id}`, trigger: incoming,
                start: "top bottom", end: "top top", invalidateOnRefresh: true,
                onUpdate: self => apply(self.progress),
                onRefresh: self => { renderer?.resize(); apply(self.progress); },
              });
              apply(trigger.progress);
            } catch {
              layer.style.visibility = "hidden";
              outgoing.style.opacity = originalOpacity;
            }
            cleanups.push(() => {
              trigger?.kill(); renderer?.destroy();
              canvas.removeEventListener("webglcontextlost", onContextLost);
              outgoing.style.opacity = originalOpacity;
              layer.style.visibility = "hidden";
              layer.style.removeProperty("opacity");
              delete layer.dataset.renderer;
            });
          });
          ScrollTrigger.refresh();
          return () => cleanups.forEach(cleanup => cleanup());
        });
        return () => media.revert();
      });
    });
    return () => { disposed = true; context?.revert(); };
  }, [mounted]);

  return mounted ? createPortal(<div ref={layersRef} aria-hidden="true" className={styles.layers}>
    {boundaries.map(boundary => <div key={boundary.id} className={styles.cover} data-section-handoff={boundary.id}>
      <canvas className={styles.canvas} />
      <div className={styles.fallback} data-handoff-fallback />
    </div>)}
  </div>, document.body) : null;
}
