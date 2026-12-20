import Script from "next/script";

/* ==========================================================================
   GA4 — "GA4 ready", and honest about it (client brief, 16 Sept, for the
   /start launch). There is no analytics anywhere in this project and no
   measurement ID has been supplied as of this date.

   NEVER A HARDCODED PLACEHOLDER. A literal "G-XXXXXXX" would load a real
   script tag against a real Google endpoint that quietly 404s/no-ops in
   production — worse than no analytics, because it looks wired up in a
   view-source check. This component instead reads
   `NEXT_PUBLIC_GA_ID` (documented in .env.example, same voice as
   RESEND_API_KEY) and renders nothing at all — not even an empty <Script> —
   when it is unset.

   `afterInteractive` per node_modules/next/dist/docs/01-app/03-api-reference/
   02-components/script.md: "Tag managers, Analytics" are its named use
   case, and it loads after hydration rather than blocking first paint —
   this is a paid-traffic landing page with a speed budget (see
   components/start/), so nothing here may compete with the hero for the
   main thread on first load.

   Mounted once in app/layout.tsx so it covers every route, not just
   /start — the same ID would otherwise need wiring into each page. */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}');`}
      </Script>
    </>
  );
}

/* ==========================================================================
   track() — client brief, 16 Sept: "merge of / and /start... EXACTLY THREE
   GA4 events, no more. They exist to show where visitors drop off." This is
   the one call site every one of the three fires through, so no call site
   has to know or care whether GA4 is actually configured.

   NEVER THROWS. `gtag` is a plain function the inline script above attaches
   to `window` when `NEXT_PUBLIC_GA_ID` is set (see Analytics() itself) — it
   simply does not exist when the env var is unset, and it can additionally
   be missing at runtime because an ad blocker or a privacy extension ate the
   googletagmanager.com request before this ever runs. Both are ordinary,
   expected states, not errors: a click handler that opens the enquiry form
   or a form that just sent a lead must never fail because analytics did not
   load. The `typeof` check and try/catch below are what make that true.

   THE THREE EVENTS, and what each drop-off reveals:
     1. offer_viewed  — fired once (components/offer/Offer.tsx), the first
        time the OFFER section (the headline/subheadline/CTA directly below
        the hero) enters the viewport. A visitor who never fires this landed
        and left without scrolling past the video at all.
     2. cta_click     — fired when a primary "Plan my trip"-class CTA is
        clicked, carrying a `location` param ("offer" | "closing") so the
        client can see which placement of the same enquiry-opening action
        actually gets pressed. A visitor who reaches offer_viewed but never
        fires this saw the offer and was not persuaded by it.
     3. lead_submit    — fired only on a SUCCESSFUL enquiry submission (see
        the success branch in components/enquiry/EnquiryPage.tsx's onSubmit,
        never the honeypot short-circuit above it, and never the catch
        block). A visitor who fires cta_click but never this one opened the
        form and abandoned it.
   Together the three mark the funnel's only three checkpoints the client
   asked to see: fold, offer, and form. DO NOT add a fourth — no scroll
   depth, no automatic page_view beyond GA4's own, no outbound-link
   tracking. The client said three and meant three. */
type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

export function track(event: string, params?: Record<string, unknown>) {
  try {
    if (typeof window === "undefined") return;
    if (typeof window.gtag !== "function") return;
    window.gtag("event", event, params);
  } catch {
    // Ad blockers, privacy extensions, or gtag simply not present — analytics
    // must never crash a click handler or a form submission.
  }
}
