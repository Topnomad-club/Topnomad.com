"use client";

import { useEffect } from "react";
import { track } from "./gpt_Analytics";

/* One listener for every link into the Plan your trip form, so no button has to wire its own event.
   Fires cta_click with the page it came from and the interest it carries (see Analytics.tsx). */
export function CtaTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="/plan"]') as HTMLAnchorElement | null;
      if (!link) return;
      const campaign = new URL(link.href).searchParams.get("campaign") ?? "";
      track("cta_click", { location: window.location.pathname, campaign: /^[a-z0-9-]{1,100}$/.test(campaign) ? campaign : "custom" });
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || !form.getAttribute("action") || new URL(form.action).pathname !== "/plan" || form.method !== "get") return;
      const campaign = new FormData(form).get("campaign");
      track("cta_click", { location: window.location.pathname, campaign: typeof campaign === "string" && /^[a-z0-9-]{1,100}$/.test(campaign) ? campaign : "custom" });
    };
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, { capture: true });
    return () => { document.removeEventListener("click", onClick, { capture: true }); document.removeEventListener("submit", onSubmit, true); };
  }, []);
  return null;
}
