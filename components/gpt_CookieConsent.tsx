"use client";

import { useEffect, useRef, useState } from "react";
import { COOKIE_POLICY_PATH } from "@/data/gpt_legal";
import { OPEN_COOKIE_SETTINGS, onConsentChange, readConsent, saveConsent } from "./gpt_analytics/gpt_consent";
import styles from "./gpt_VisitorPrompts.module.css";

export function CookieSettingsButton() {
  return <button type="button" className={styles.settingsLink} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>Cookie settings</button>;
}

export default function CookieConsent() {
  const [view, setView] = useState<"closed" | "ask" | "manage">("closed");
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const load = () => {
      const saved = readConsent();
      setAnalytics(saved?.analytics ?? false);
      setAdvertising(saved?.advertising ?? false);
      return saved;
    };
    const sync = () => setView(load() ? "closed" : "ask");
    const open = () => { opener.current = document.activeElement as HTMLElement | null; load(); setView("manage"); };
    sync();
    const off = onConsentChange(sync);
    window.addEventListener(OPEN_COOKIE_SETTINGS, open);
    return () => { off(); window.removeEventListener(OPEN_COOKIE_SETTINGS, open); };
  }, []);
  // Only move focus when the visitor asked for the settings, never on arrival.
  useEffect(() => { if (view === "manage") panel.current?.focus({ preventScroll: true }); }, [view]);

  if (view === "closed") return null;

  function choose(choice: { analytics: boolean; advertising: boolean }) {
    saveConsent(choice);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  return <section ref={panel} tabIndex={-1} className={styles.cookies} aria-labelledby="gpt-cookie-title" data-gpt-cookie-panel data-ph-no-autocapture>
    <h2 id="gpt-cookie-title">Can we use cookies?</h2>
    <p>We use optional cookies to understand what works and improve your experience. You’re in control.</p>
    {view === "manage" && <div className={styles.options}>
      <label><span><strong>Necessary</strong>Keeps the site and enquiry form working.</span><input type="checkbox" checked disabled readOnly /></label>
      <label><span><strong>Analytics</strong>Counts visits and shows us which pages help.</span><input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} /></label>
      <label><span><strong>Advertising</strong>We don’t use advertising cookies today.</span><input type="checkbox" checked={advertising} onChange={event => setAdvertising(event.target.checked)} /></label>
    </div>}
    <div className={styles.choices}>
      <button type="button" onClick={() => choose({ analytics: true, advertising: true })}>Accept all</button>
      <button type="button" onClick={() => choose({ analytics: false, advertising: false })}>No thanks</button>
    </div>
    <div className={styles.links}>
      {view === "ask"
        ? <button type="button" onClick={() => setView("manage")}>Manage preferences</button>
        : <button type="button" onClick={() => choose({ analytics, advertising })}>Save my choices</button>}
      <a href={COOKIE_POLICY_PATH}>Cookie Policy</a>
    </div>
  </section>;
}
