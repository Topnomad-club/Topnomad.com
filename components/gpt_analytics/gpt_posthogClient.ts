import type { PostHogInterface } from "posthog-js";
import { analyticsConsented } from "./gpt_consent";
import { POSTHOG_EVENTS, POSTHOG_PATH, readAnalyticsContext, safeAnalyticsProperties, safePath, sanitizePosthogEvent, type AnalyticsContext } from "./gpt_posthogSchema";

let client: PostHogInterface | undefined;
let loading: Promise<PostHogInterface | undefined> | undefined;
let warned = false;
let lastPage = "";
const pending: { event: string; properties: Record<string, unknown> }[] = [];

export function analyticsAllowed(): boolean {
  if (!analyticsConsented() || navigator.doNotTrack === "1" || (window as Window & { doNotTrack?: string }).doNotTrack === "1") return false;
  const configured = Boolean(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN && process.env.NEXT_PUBLIC_POSTHOG_HOST);
  const productionHost = ["www.topnomads.com", "topnomads.com"].includes(window.location.hostname);
  const local = ["localhost", "127.0.0.1"].includes(window.location.hostname) && process.env.NEXT_PUBLIC_POSTHOG_CAPTURE_LOCALHOST === "true";
  return configured && (productionHost || local);
}

export function capturePosthog(event: string, raw: Record<string, unknown> = {}) {
  try {
    if (!analyticsAllowed() || !POSTHOG_EVENTS.has(event)) return;
    const properties = safeAnalyticsProperties({ ...raw, source: "client" });
    if (client) { if (!client.has_opted_out_capturing()) client.capture(event, properties); }
    else if (pending.length < 40) pending.push({ event, properties });
  } catch { /* Analytics must never interrupt a form, click or route change. */ }
}

/** Stop at once when the visitor withdraws, and forget the anonymous ID. */
export function applyPosthogConsent() {
  if (analyticsConsented()) { if (client?.has_opted_out_capturing()) client.opt_in_capturing(); return; }
  pending.length = 0;
  lastPage = "";
  if (!client) return;
  client.reset();
  client.opt_out_capturing();
  try { for (const key of Object.keys(sessionStorage)) if (key.startsWith("ph_")) sessionStorage.removeItem(key); } catch { /* Storage may be blocked. */ }
}

export function capturePageview(pathname: string) {
  if (!client || !analyticsAllowed() || client.has_opted_out_capturing()) return;
  const path = safePath(pathname);
  if (lastPage === path) return;
  lastPage = path;
  client.capture("$pageview", { $current_url: window.location.origin + path, $pathname: path });
}

export function initializePosthog(): Promise<PostHogInterface | undefined> {
  if (typeof window === "undefined") return Promise.resolve(undefined);
  if (!analyticsAllowed()) {
    if (process.env.NODE_ENV !== "production" && !warned && (!process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || !process.env.NEXT_PUBLIC_POSTHOG_HOST)) {
      warned = true;
      const missing = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.error(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
    }
    return Promise.resolve(undefined);
  }
  if (loading) return loading;
  loading = import("posthog-js").then(({ default: posthog }) => {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
      api_host: POSTHOG_PATH,
      ui_host: new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST!).origin.replace(".i.posthog.com", ".posthog.com"),
      defaults: "2026-08-30",
      capture_pageview: false,
      capture_pageleave: true,
      capture_performance: { web_vitals: true },
      // Retain anonymous IDs across native campaign GET forms in this tab,
      // without creating long-lived tracking cookies or identified profiles.
      persistence: "sessionStorage",
      person_profiles: "never",
      respect_dnt: true,
      save_referrer: false,
      save_campaign_params: false,
      disable_capture_url_hashes: true,
      mask_all_text: true,
      mask_all_element_attributes: true,
      autocapture: { dom_event_allowlist: ["click"], capture_copied_text: false, capture_value_css_selector_allowlist: [], css_selector_ignorelist: ["form", "[data-gpt-plan]", ".ph-no-autocapture", "[data-ph-no-autocapture]"] },
      disable_session_recording: true,
      capture_exceptions: false,
      enable_recording_console_log: false,
      disable_surveys: true,
      disable_conversations: true,
      before_send: event => sanitizePosthogEvent(event),
      loaded(instance) {
        client = instance;
        try {
          // PostHog remembers an earlier "No thanks" in this browser. We only get
          // here after a newer "Accept", so clear it or nothing is ever recorded.
          if (instance.has_opted_out_capturing()) instance.opt_in_capturing();
          capturePageview(window.location.pathname);
          for (const item of pending.splice(0)) capturePosthog(item.event, item.properties);
        } catch { /* Optional analytics cannot affect the page. */ }
      },
    });
    return client;
  }).catch(() => { pending.length = 0; return undefined; });
  return loading;
}

export function getAnalyticsContext(): AnalyticsContext | undefined {
  try {
    if (!client || !analyticsAllowed() || client.has_opted_out_capturing()) return;
    return readAnalyticsContext({ distinctId: client.get_distinct_id(), sessionId: client.get_session_id(), attemptId: crypto.randomUUID() });
  } catch { return; }
}
