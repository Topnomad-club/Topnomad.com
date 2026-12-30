"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import NewsletterField from "./gpt_NewsletterField";
import { readConsent } from "./gpt_analytics/gpt_consent";
import { capturePosthog } from "./gpt_analytics/gpt_posthogClient";
import { isSubscribed, newsletterPopupDue, rememberNewsletter } from "./gpt_newsletterMemory";
import styles from "./gpt_VisitorPrompts.module.css";

const CLEAR_SECONDS = 8;
const QUIET_PAGES = ["/plan", "/enquire", "/privacy", "/terms"];

/** True while the visitor is choosing cookies, filling something in, or has a menu or dialog open. */
function busy() {
  return document.hidden || !readConsent()
    || Boolean(document.querySelector("dialog[open], [data-gpt-cookie-panel], [data-gallery-viewer], .gpt-menu-button[aria-expanded='true']"))
    || Boolean(document.activeElement?.matches("input, textarea, select, [contenteditable='true']"));
}

export default function NewsletterPopup() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open || QUIET_PAGES.includes(pathname) || !newsletterPopupDue()) return;
    let clear = 0;
    const timer = window.setInterval(() => {
      clear = busy() ? 0 : clear + 1;
      if (clear < CLEAR_SECONDS) return;
      window.clearInterval(timer);
      if (newsletterPopupDue()) setOpen(true);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pathname, open]);

  useEffect(() => {
    if (!open || !dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    rememberNewsletter("shown");
    capturePosthog("newsletter_popup_view", { form: "newsletter" });
  }, [open]);

  if (!open) return null;

  function closed() {
    setOpen(false);
    if (isSubscribed()) return;
    rememberNewsletter("dismissed");
    capturePosthog("newsletter_popup_dismiss", { form: "newsletter" });
  }

  return <dialog ref={dialog} className={styles.popup} aria-labelledby="gpt-newsletter-popup-title" onClose={closed}
    onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
    <div className={styles.popupInner}>
      <button type="button" className={styles.close} aria-label="Close" autoFocus onClick={() => dialog.current?.close()}><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" /></svg></button>
      <img src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width={1123} height={420} />
      <h2 id="gpt-newsletter-popup-title">Hear from us, without starting an enquiry.</h2>
      <p>Travel news and future departures. No commitment.</p>
      <div><NewsletterField /></div>
    </div>
  </dialog>;
}
