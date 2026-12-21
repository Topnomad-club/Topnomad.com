"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { STAGES } from "./gpt_planConfig";
import PlanButton from "./gpt_PlanButton";
import styles from "./gpt_PlanFlow.module.css";
import CampaignGlyph from "../gpt_CampaignGlyph";

export default function JourneyRibbon({ stage, highest, path, busy, go }: { stage: number; highest: number; path: string; busy: boolean; go: (stage: number) => void }) {
  const plane = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const motion = gsap.to(plane.current, { xPercent: stage * 100, duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : .48, ease: "power3.inOut", overwrite: true });
    return () => { motion.kill(); };
  }, [stage]);
  return <>
    <p className={styles.srOnly} role="status" aria-atomic="true">Step {stage + 1} of 4. {STAGES[stage]}.</p>
    <nav className={styles.ribbon} aria-label="Your request progress">
      <span className={styles.activePlane} data-last={stage === STAGES.length - 1 || undefined} ref={plane} aria-hidden="true" />
      <ol>{STAGES.map((label, index) => <li key={label}>
        <PlanButton type="button" disabled={busy || index > highest} aria-current={stage === index ? "step" : undefined} onClick={() => go(index)}>
          <span>{index < stage && <span aria-hidden="true" className={styles.completed}><CampaignGlyph name="check" size={13} /></span>}{label}</span>
          <small>{stage === index ? index === 0 ? path || "Choose what you need" : index === 1 ? "The details, handled" : index === 2 ? "Stay in touch" : "Check before sending" : "\u00a0"}</small>
        </PlanButton>
      </li>)}</ol>
    </nav>
    <div className={styles.mobileProgress} aria-label={`Step ${stage + 1} of 4: ${STAGES[stage]}`}>
      <span>{stage + 1} of 4</span><strong>{STAGES[stage]}</strong><small>{stage === 0 ? "Start with what you know" : stage === 1 ? "Tell us what to take care of" : stage === 2 ? "How we can reach you" : "Check your request"}</small>
      <div className={styles.progressSegments} aria-hidden="true">{STAGES.map((label, index) => <i key={label} data-reached={index <= stage} />)}</div>
    </div>
  </>;
}
