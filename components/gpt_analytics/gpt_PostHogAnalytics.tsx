"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onConsentChange } from "./gpt_consent";
import { applyPosthogConsent, capturePageview, initializePosthog } from "./gpt_posthogClient";

export default function PostHogAnalytics() {
  const pathname = usePathname();
  useEffect(() => {
    let active = true;
    const start = () => { void initializePosthog().then(() => { if (active && pathname) capturePageview(pathname); }).catch(() => {}); };
    start();
    const off = onConsentChange(() => { applyPosthogConsent(); start(); });
    return () => { active = false; off(); };
  }, [pathname]);
  return null;
}
