"use client";

import { useEffect, useRef } from "react";
import { SITE_CONTACT } from "@/data/gpt_siteContact";
import { createClosingMotion } from "./gpt_closingMotion";
import styles from "./gpt_ClosingInvitation.module.css";
import TransitionLink from "./gpt_TransitionLink";

export default function ClosingInvitationSection() {
  const rootRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void document.fonts.ready.then(() => { if (!cancelled) dispose = createClosingMotion(root); });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section id="where-next" className={styles.closing} ref={rootRef} aria-labelledby="gpt-closing-heading" data-chapter="09">
      <div className={styles.window} data-closing-window data-chapter-content>
        <picture className={styles.photo}>
          <source media="(max-width: 760px)" srcSet="/images/gpt_where_next_wing_mobile.webp" />
          <img src="/images/gpt_where_next_wing_desktop.webp" alt="An aircraft wing above sunlit clouds at sunset." width={1440} height={900} loading="lazy" decoding="async" />
        </picture>
        <div className={styles.shade} aria-hidden="true" />
        <div className={styles.copy}>
          <div className={styles.mask}><h2 id="gpt-closing-heading" data-closing-heading>Where next?</h2></div>
          <p data-closing-copy>Tell us where you want to go. We will handle what it takes to get you there well.</p>
          <div className={styles.mask}>
            <div className={styles.actions} data-closing-actions>
              <TransitionLink id="gpt_plan_closing_cta" className={styles.primary} href={SITE_CONTACT.planHref}>Plan My Trip</TransitionLink>
              <a className={styles.secondary} href={SITE_CONTACT.planHref}>Discuss your trip</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
