"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { track } from "./gpt_Analytics";

/* One listener for every link into the Plan your trip form, so no button has to wire its own event.
   Fires cta_click with the page it came from and the interest it carries (see Analytics.tsx). */
export function CtaTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="/plan"]') as HTMLAnchorElement | null;
      if (!link) return;
      const campaign = new URL(link.href).searchParams.get("campaign") ?? "";
      const properties = { location: window.location.pathname, campaign: /^[a-z0-9-]{1,100}$/.test(campaign) ? campaign : "custom" };
      track("cta_click", properties);
      posthog.capture("cta_click", properties);
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || new URL(form.action).pathname !== "/plan" || form.method !== "get") return;
      const data = new FormData(form);
      const campaign = data.get("campaign");
      const destination = data.get("destination");
      const properties = { location: window.location.pathname, campaign: typeof campaign === "string" && /^[a-z0-9-]{1,100}$/.test(campaign) ? campaign : "custom" };
      track("cta_click", properties);
      posthog.capture("cta_click", { ...properties, destination: typeof destination === "string" && /^[a-z0-9-]{1,100}$/.test(destination) ? destination : undefined });
    };
    // Email and external links. WhatsApp is left to whatsapp_handoff.
    const onLeave = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      if (link.protocol === "mailto:") {
        posthog.capture("contact_email_clicked", { location: window.location.pathname });
      } else if ((link.protocol === "https:" || link.protocol === "http:") && link.hostname !== window.location.hostname && link.hostname !== "wa.me") {
        posthog.capture("outbound_link_clicked", { location: window.location.pathname, destination_host: link.hostname });
      }
    };
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("click", onLeave, { capture: true });
    return () => { document.removeEventListener("click", onLeave, { capture: true }); document.removeEventListener("click", onClick, { capture: true }); document.removeEventListener("submit", onSubmit, true); };
  }, []);
  return null;
}
