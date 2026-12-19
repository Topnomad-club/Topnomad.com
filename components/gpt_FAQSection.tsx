"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CurrencyPricing } from "@/data/gpt_currency";
import { gptFaqs } from "@/data/gpt_faqs";
import styles from "./gpt_FAQSection.module.css";

export default function FAQSection({ pricing }: { pricing: CurrencyPricing }) {
  const price = new Intl.NumberFormat("en-US", { style: "currency", currency: pricing.currency }).format(75.45 * (pricing.usdRate ?? 1));
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    let disposed = false;
    let context: gsap.Context | undefined;
    let refreshTimer = 0;
    const inner = root.querySelector<HTMLElement>("[data-faq-layout]")!;
    let height = inner.offsetHeight;
    // Disclosures change the document height. Remeasure the existing closing
    // entrance and finite chapter holds without adding a pin to this section.
    const observer = new ResizeObserver(() => {
      const nextHeight = inner.offsetHeight;
      if (nextHeight === height) return;
      height = nextHeight;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        if (!disposed) ScrollTrigger.refresh(true);
      }, 120);
    });
    observer.observe(inner);

    void document.fonts.ready.then(() => {
      if (disposed) return;
      context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const title = root.querySelectorAll<HTMLElement>("[data-faq-title]");
          const intro = root.querySelector<HTMLElement>("[data-faq-intro]")!;
          const rows = root.querySelectorAll<HTMLElement>("details");
          let entry: gsap.core.Timeline | undefined;
          const reveals: gsap.core.Tween[] = [];
          try {
            // Terrene-derived masked rise; no new canonical text variant.
            entry = gsap.timeline({ paused: true });
            entry.fromTo(title, { yPercent: 110 }, {
              yPercent: 0, duration: .85, stagger: .09, ease: "power4.out", immediateRender: false,
            });
            entry.fromTo(intro, { y: 18, opacity: 0 }, {
              y: 0, opacity: 1, duration: .7, ease: "power4.out", immediateRender: false,
            }, .2);
            ScrollTrigger.create({
              // The shared hero-style cover releases after top 38%. Start the
              // entrance here, not invisibly underneath its opaque middle state.
              id: "gpt-faq-intro", trigger: root, start: () => window.innerWidth <= 780 ? "top 95%" : "top 38%", once: true,
              onEnter: () => entry?.play(),
            });
            rows.forEach((row, index) => {
              reveals.push(gsap.fromTo(row, { y: 18, opacity: 0 }, {
                y: 0, opacity: 1, duration: .65, delay: index === 0 ? .12 : 0, ease: "power4.out",
                scrollTrigger: { trigger: row, start: () => index === 0 && window.innerWidth > 780 ? "top 38%" : "top 88%", once: true },
              }));
            });
            // Only hide text once its reveal and trigger exist. CSS/SSR is final.
            if (entry.progress() === 0) {
              gsap.set(title, { yPercent: 110 });
              gsap.set(intro, { y: 18, opacity: 0 });
            }
          } catch (error) {
            entry?.kill();
            reveals.forEach(reveal => { reveal.scrollTrigger?.kill(); reveal.kill(); });
            ScrollTrigger.getById("gpt-faq-intro")?.kill();
            gsap.set([...title, intro, ...rows], { clearProps: "transform,opacity" });
            console.warn("Top Nomads FAQ entrance skipped; native disclosures remain available.", error);
          }
        });
        return () => media.revert();
      }, root);
    });

    return () => {
      disposed = true;
      window.clearTimeout(refreshTimer);
      observer.disconnect();
      context?.revert();
    };
  }, []);

  return (
    <section id="faq" className={styles.section} ref={rootRef} aria-labelledby="gpt-faq-heading">
      <div className={styles.inner} data-faq-layout>
        <header className={styles.intro}>
          <h2 id="gpt-faq-heading" className={styles.heading}>
            <span className={styles.mask}><span data-faq-title>Your questions,</span></span>{" "}
            <span className={styles.mask}><span data-faq-title>answered</span></span>
          </h2>
          <p className={styles.description} data-faq-intro>
            Everything you need to know before starting your journey.
          </p>
        </header>
        <div className={styles.list}>
          {gptFaqs(price, pricing.currency).map((item, index) => (
            <details key={item.question} className={styles.item} name="gpt-home-faq" open={index === 0}>
              <summary className={styles.question}>
                <span>{item.question}</span>
                <span className={styles.icon} aria-hidden="true" />
              </summary>
              <p className={styles.answer}>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
