"use client";

import { useEffect, useId, useRef, useState } from "react";
import { subscribe } from "./gpt_subscribe";
import { rememberNewsletter } from "./gpt_newsletterMemory";
import { PRIVACY_PATH } from "@/data/gpt_legal";
import { SITE_CONTACT } from "@/data/gpt_siteContact";
import { capturePosthog, getAnalyticsContext } from "./gpt_analytics/gpt_posthogClient";
import styles from "./gpt_ClosingInvitation.module.css";
import CampaignGlyph from "./gpt_CampaignGlyph";

export default function NewsletterField() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const company = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  useEffect(() => setReady(true), []);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (pending.current || state === "done") return;
    pending.current = true;
    setState("sending");
    const telemetry = getAnalyticsContext();
    capturePosthog("newsletter_submit_attempted", { form: "newsletter", attempt_id: telemetry?.attemptId });
    try {
      const result = await subscribe({ email, company: company.current?.value ?? "", telemetry });
      setMessage(result.message);
      if (result.ok) { setState("done"); setEmail(""); rememberNewsletter("subscribed"); }
      else {
        capturePosthog("newsletter_submit_failed", { form: "newsletter", attempt_id: telemetry?.attemptId, reason: "rejected" });
        setState("error");
      }
    } catch {
      capturePosthog("newsletter_submit_failed", { form: "newsletter", attempt_id: telemetry?.attemptId, reason: "network" });
      setMessage("We could not confirm your signup. Please try again or email us instead.");
      setState("error");
    } finally {
      pending.current = false;
    }
  }

  if (state === "done") return <p className={styles.newsletterDone} role="status">{message}</p>;

  return <form className={styles.newsletterForm} onSubmit={send} noValidate aria-busy={state === "sending"}>
    <label className={styles.srOnlyLabel} htmlFor={`${id}-email`}>Your email address</label>
    <div className={styles.newsletterRow}>
      <input
        id={`${id}-email`} type="email" name="email" inputMode="email" autoComplete="email"
        placeholder="your@email.com" maxLength={254} required value={email} readOnly={!ready || state === "sending"}
        aria-invalid={state === "error"} aria-describedby={message ? `${id}-status` : undefined}
        onChange={(event) => { setEmail(event.target.value); if (state === "error") { setState("idle"); setMessage(""); } }}
      />
      <button type="submit" disabled={!ready || state === "sending"} aria-label="Sign up for updates">
        {state === "sending" ? "Sending" : "Sign up"}
        <span><CampaignGlyph name="arrow-up-right" size={18} /></span>
      </button>
    </div>
    {/* Named like a real field so a bot fills it; never shown to people. */}
    <input ref={company} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className={styles.newsletterTrap} />
    <p id={`${id}-status`} className={state === "error" ? styles.newsletterError : styles.newsletterNote} role={state === "error" ? "alert" : "status"}>
      {message || <>You can unsubscribe at any time. <a className={styles.newsletterPrivacy} href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</>}
    </p>
    <noscript><p className={styles.newsletterNote}>Signup needs JavaScript. <a href={`mailto:${SITE_CONTACT.email}`}>Email us to request updates.</a></p></noscript>
  </form>;
}
