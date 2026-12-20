"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NEWSLETTER } from "@/lib/content";
import { NewsletterForm } from "./NewsletterForm";
import s from "./NewsletterPopup.module.css";

/* ==========================================================================
   THE NEWSLETTER POP-UP — strategy review item 17 / founder's revision list
   item 4.iii (16 Sept, verbatim): "Have a pop-up on the landing page that
   tells you to join our newsletter after scrolling on the site for 15-30
   seconds." Mounted once, in app/page.tsx only — /apply and /enquire never
   render this component, which is what keeps it off those two pages without
   needing a route check here.

   THE TRIGGER IS TIME-WITH-ENGAGEMENT, NOT A LOAD TIMER. A visitor who has
   not scrolled has not engaged, so the 15-30s window the founder specified
   is measured from the first real scroll, not from mount:
     1. Wait for the first scroll past SCROLL_ENGAGE_PX (120px — past the
        point an accidental trackpad twitch would reach, but early enough
        that anyone reading the page at all will cross it).
     2. Start a timer from THAT moment, not from page load.
     3. Show the pop-up after POPUP_DELAY_MS — 20 SECONDS, the midpoint of
        the founder's 15-30s window.
   A visitor who never scrolls never sees it, no matter how long the tab
   stays open — that is the "with some scroll engagement" half of the brief,
   not an accident of the implementation.

   PERSISTENCE. Dismissing (Escape, the close control, or the honeypot's
   silent "success") or submitting the form both set a localStorage flag —
   once written, the effect below never re-arms and the component renders
   nothing for the rest of this browser. Wrapped in try/catch: private
   browsing and blocked storage both throw on `setItem`/`getItem`, and per
   the brief the fallback there is "don't show it again this session," not a
   crash — `sessionDismissed` (module scope, see below) covers that case.

   NOT A MODAL. There is no scrim — the page underneath stays fully visible
   and interactive, which is the simplest way to satisfy "must not trap the
   visitor" outright rather than build a trap and then add an escape hatch.
   It is a corner card that can be ignored as easily as it can be read.

   FOCUS. On open, focus moves to the card's close control (§ "focus should
   move into it"); Escape (or the close control) closes it and returns focus
   to whatever the visitor was doing before it appeared. Tabbing is left
   alone — a non-modal surface has no business trapping Tab, only Escape and
   the explicit close control are asked to do anything here. */

const STORAGE_KEY = "tn_newsletter_dismissed";
const SCROLL_ENGAGE_PX = 120;
/* 5s. This was 20s, the midpoint of the founder's original 15-30s window
   (revision item 4.iii); the client shortened it directly on 16 Sept: "add
   the pop up, newsletter after 5 secs of scrolling on the site."

   The scroll gate below is what keeps this from being a five-second
   interruption to someone who has not engaged at all: the timer does not
   start on load, it starts the first time the reader passes
   SCROLL_ENGAGE_PX. So the earliest it can appear is five seconds after
   they begin reading, not five seconds after they arrive. */
const POPUP_DELAY_MS = 5_000;
/* Matches NewsletterPopup.module.css's entrance/exit transition
   (--duration-ui, 250ms) plus a small buffer — long enough that the card is
   still mounted while it fades/slides out, short enough it never blocks a
   fast second dismissal. */
const CLOSE_ANIM_MS = 280;

/* In-memory fallback for when localStorage throws (private mode, blocked
   storage). Module-scoped so it survives this component being torn down and
   remounted by React within the same page load, but resets on a real reload
   — which is exactly "don't show it again this session." */
let sessionDismissed = false;

/* DISMISSAL EXPIRES. It used to be permanent: one close wrote "1" and the
   pop-up was gone in that browser forever. That is why the client reported
   never seeing it after the 5s change — their browser still carried the flag
   from an earlier visit, so the timing change was real but invisible to them.

   A visitor who says "not now" has said exactly that, not "never". Thirty
   days is long enough that nobody is nagged on a return visit the same week,
   short enough that a genuine second visit months later still gets the
   offer. The stored value is a timestamp rather than a flag, and anything
   unparseable (including the legacy "1") is treated as expired, so old
   browsers self-heal on the next visit instead of staying silenced. */
const DISMISS_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function readDismissed(): boolean {
  if (sessionDismissed) return true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at) || at <= 0) {
      /* Legacy "1", or corrupted. Clear it so this browser starts fresh. */
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
    if (Date.now() - at > DISMISS_TTL_MS) {
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
    return true;
  } catch {
    return sessionDismissed;
  }
}

function persistDismissed() {
  sessionDismissed = true;
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    /* Storage unavailable — sessionDismissed above already covers it for
       the rest of this session. */
  }
}

export function NewsletterPopup() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
    setDismissed(readDismissed());
  }, []);

  /* The scroll-then-timer trigger. Skipped entirely if already dismissed —
     no listener is worth attaching for a pop-up that can never show. */
  useEffect(() => {
    if (dismissed || open) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const onScroll = () => {
      if (window.scrollY < SCROLL_ENGAGE_PX) return;
      window.removeEventListener("scroll", onScroll);
      timer = setTimeout(() => {
        if (!cancelled) setOpen(true);
      }, POPUP_DELAY_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      if (timer) clearTimeout(timer);
    };
  }, [dismissed, open]);

  /* Focus management — moves in on open, and Escape both closes and returns
     focus to wherever it came from. */
  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    setOpen(false);
    persistDismissed();
    restoreFocus.current?.focus?.();
    // Unmount only after the CSS exit transition has had time to play —
    // flipping `dismissed` immediately would yank the card off-screen
    // instantly instead of letting it fade/slide out.
    setTimeout(() => setDismissed(true), CLOSE_ANIM_MS);
  };

  const onSubmitted = () => {
    persistDismissed();
    // Leave the confirmation on screen briefly rather than yanking the
    // card away the instant the request resolves, then close exactly like
    // a manual dismissal.
    setTimeout(() => {
      setOpen(false);
      setTimeout(() => setDismissed(true), CLOSE_ANIM_MS);
    }, 2200);
  };

  if (!mounted || dismissed) return null;

  return createPortal(
    <div
      className={s.wrap}
      data-open={open || undefined}
      role="dialog"
      aria-modal="false"
      aria-labelledby="newsletter-popup-title"
      ref={cardRef}
      inert={open ? undefined : true}
    >
      <button
        type="button"
        ref={closeRef}
        className={s.close}
        onClick={close}
        aria-label="Close"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" strokeWidth="1.5" />
          <line x1="13" y1="1" x2="1" y2="13" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <p id="newsletter-popup-title" className={`display ${s.title}`}>
        {NEWSLETTER.popupTitle}
      </p>
      <p className={s.body}>{NEWSLETTER.body}</p>

      <div className={s.formWrap}>
        <NewsletterForm variant="light" onSuccess={onSubmitted} />
      </div>

      <button type="button" className={s.dismiss} onClick={close}>
        {NEWSLETTER.dismiss}
      </button>
    </div>,
    document.body
  );
}
