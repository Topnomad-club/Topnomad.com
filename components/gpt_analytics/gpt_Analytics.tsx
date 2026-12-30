"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { analyticsConsented, onConsentChange } from "./gpt_consent";
import { capturePosthog } from "./gpt_posthogClient";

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
  const valid = Boolean(gaId && /^G-[A-Z0-9]+$/.test(gaId));
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (!valid) return;
    // Basic consent mode: the Google script is not requested at all before a yes.
    const apply = () => {
      const yes = analyticsConsented();
      (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = !yes;
      if (yes) { setAllowed(true); return; }
      const domain = window.location.hostname.replace(/^www\./, "");
      for (const name of document.cookie.split(";").map(part => part.split("=")[0].trim())) {
        if (/^_ga/.test(name)) for (const scope of ["", `; domain=.${domain}`]) document.cookie = `${name}=; path=/; max-age=0${scope}`;
      }
    };
    apply();
    return onConsentChange(apply);
  }, [gaId, valid]);
  if (!valid || !allowed) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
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

   THE THREE EVENTS (revised by the founder, 30 Nov 2026, for the trips -> form -> WhatsApp funnel;
   still three, so the page stays light):
     1. cta_click        — entry to the qualification form: placement, page path,
                           and a known campaign slug only.
     2. lead_submit      — server-checked outcome: form, routing and budget tier.
     3. whatsapp_handoff — a qualified traveller continues on WhatsApp.
   Never send names, email addresses or free-text enquiry answers to analytics.
   Visitors, countries, devices, sources and drop-off between pages come from GA4's own automatic
   page_view. Build the funnel in GA4 Explore: page_view /campaigns -> cta_click -> lead_submit
   -> whatsapp_handoff. DO NOT add a fourth event. */
type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

export function track(event: string, params?: Record<string, unknown>) {
  capturePosthog(event, params);
  try {
    if (typeof window === "undefined" || !analyticsConsented()) return;
    if (typeof window.gtag !== "function") return;
    window.gtag("event", event, params);
  } catch {
    // Ad blockers, privacy extensions, or gtag simply not present — analytics
    // must never crash a click handler or a form submission.
  }
}
