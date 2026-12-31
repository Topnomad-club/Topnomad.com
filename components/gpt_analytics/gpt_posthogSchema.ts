import { campaigns } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";

export const POSTHOG_PATH = "/gpt_beacon";
export const POSTHOG_EVENTS = new Set([
  "$pageview", "$pageleave", "$autocapture", "$web_vitals",
  "cta_click", "lead_submit", "whatsapp_handoff",
  "plan_form_viewed", "plan_form_started", "plan_step_viewed", "plan_step_completed",
  "plan_validation_failed", "plan_submit_attempted", "plan_submit_failed",
  "plan_request_validated", "plan_delivery_result", "plan_request_rejected",
  "newsletter_popup_view", "newsletter_popup_dismiss", "newsletter_submit_attempted", "newsletter_submit_failed", "newsletter_request_rejected", "newsletter_delivery_result",
]);
const campaignIds = new Set([...campaigns.map(item => item.slug), "china", "custom"]);
const requestTypes = new Set(["trip", "visa", "campaign", "tour", "service", "group", "unsure"]);
const fieldIds = new Set(["path", "destination", "departure", "timing", "flexibility", "travellers", "purpose", "support", "notes", "nationality", "residence", "visaSupport", "campaign", "tour", "pickup", "dropoff", "time", "service", "serviceDetails", "checkin", "checkout", "organisation", "decision", "hopes", "help", "travellerType", "tripPurpose", "budget", "stayPreference", "name", "email", "channel", "phone", "consent"]);
const reasons = new Set(["network", "timeout", "rejected", "invalid_request", "validation", "rate_limit", "not_configured", "provider_failed", "provider_unacknowledged"]);
const serviceIds = new Set(["travel-concierge", "visa-assistance", "flight-booking", "hotel-booking", "airport-transfers", "private-tours", "group-travel", "reservations", "on-trip-support"]);
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export type AnalyticsContext = { distinctId: string; sessionId: string; attemptId: string };

export function safePath(value: string): string {
  const pathname = value.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (["/", "/plan", "/campaigns", "/services", "/tours"].includes(pathname)) return pathname;
  const campaign = /^\/campaigns\/([^/]+)(\/gallery)?$/.exec(pathname);
  if (campaign && campaignIds.has(campaign[1])) return pathname;
  const service = /^\/services\/([^/]+)$/.exec(pathname);
  if (service && serviceIds.has(service[1])) return pathname;
  return "/other";
}

export function safeAnalyticsProperties(raw: Record<string, unknown> = {}): Record<string, string | number | boolean | string[]> {
  const result: Record<string, string | number | boolean | string[]> = { event_schema: 1 };
  for (const [key, value] of Object.entries(raw)) {
    if (key === "request_type" && typeof value === "string" && requestTypes.has(value)) result[key] = value;
    else if (key === "campaign" && typeof value === "string") result[key] = campaignIds.has(value) ? value : "custom";
    else if (key === "form" && ["plan_your_trip", "newsletter"].includes(String(value))) result[key] = String(value);
    else if (key === "screen" && ["choose", "tripKind", "arrival", "details"].includes(String(value))) result[key] = String(value);
    else if (key === "source" && ["client", "server"].includes(String(value))) result[key] = String(value);
    else if (key === "reason" && typeof value === "string" && reasons.has(value)) result[key] = value;
    else if (key === "status" && ["accepted", "failed", "unconfirmed"].includes(String(value))) result[key] = String(value);
    else if (key === "routing" && ["qualified", "declined"].includes(String(value))) result[key] = String(value);
    else if (key === "delivery_route" && ["primary", "fallback", "unavailable", "failed", "audience", "team_request"].includes(String(value))) result[key] = String(value);
    else if (["delivered", "qualified", "retry"].includes(key) && typeof value === "boolean") result[key] = value;
    else if (key === "stage" && Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 3) result[key] = Number(value);
    else if (["error_count", "duration_ms"].includes(key) && typeof value === "number" && Number.isFinite(value)) result[key] = Math.max(0, Math.min(3_600_000, Math.round(value)));
    else if (key === "location" && typeof value === "string") result[key] = safePath(value);
    else if (key === "field_ids" && Array.isArray(value)) result[key] = [...new Set(value.filter((id): id is string => typeof id === "string" && fieldIds.has(id)))].slice(0, 40);
    else if (key === "attempt_id" && typeof value === "string" && UUID.test(value)) result[key] = value;
  }
  return result;
}

export function readAnalyticsContext(value: unknown): AnalyticsContext | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const context = value as Record<string, unknown>;
  if (![context.distinctId, context.sessionId, context.attemptId].every(id => typeof id === "string" && UUID.test(id))) return;
  return { distinctId: context.distinctId as string, sessionId: context.sessionId as string, attemptId: context.attemptId as string };
}

/** A strict wire boundary: SDK metadata cannot reintroduce answers or URL queries. */
export function sanitizePosthogEvent<T extends { event: string; properties: Record<string, unknown> }>(event: T): T | null {
  if (!POSTHOG_EVENTS.has(event.event)) return null;
  const properties: Record<string, unknown> = safeAnalyticsProperties(event.properties);
  const metadata = ["distinct_id", "token", "$session_id", "$window_id", "$device_id", "$insert_id", "$lib", "$lib_version", "$browser", "$browser_version", "$os", "$os_version", "$device_type", "$screen_height", "$screen_width", "$viewport_height", "$viewport_width", "$event_type", "$time"];
  for (const key of metadata) {
    const value = event.properties[key];
    if (typeof value === "string" && value.length <= 160 && !/[\r\n@]/.test(value) || typeof value === "number" && Number.isFinite(value)) properties[key] = value;
  }
  for (const key of ["$current_url", "$initial_current_url", "$session_entry_url", "$referrer", "$initial_referrer", "$session_entry_referrer"]) {
    const value = event.properties[key];
    if (typeof value !== "string" || !value) continue;
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol)) continue;
      properties[key] = url.origin + (key.includes("referrer") ? "" : safePath(url.pathname));
    } catch { /* Invalid URLs never reach ingestion. */ }
  }
  for (const key of ["$pathname", "$prev_pageview_pathname", "$session_entry_pathname"]) {
    if (typeof event.properties[key] === "string") properties[key] = safePath(event.properties[key]);
  }
  // Web analytics groups by these. Domains only, and never more than the URLs above already say.
  for (const key of ["$host", "$session_entry_host", "$referring_domain", "$session_entry_referring_domain"]) {
    const value = event.properties[key];
    if (typeof value === "string" && (value === "$direct" || /^[a-z0-9.-]{1,120}(:\d{1,5})?$/i.test(value))) properties[key] = value;
  }
  for (const [key, value] of Object.entries(event.properties)) {
    if (/^\$(web_vitals_(FCP|LCP|CLS|INP|TTFB)_value|prev_pageview_(duration|(last|max)_(scroll|content)(_percentage)?))$/.test(key) && typeof value === "number" && Number.isFinite(value)) properties[key] = value;
  }
  properties.$process_person_profile = false;
  return { ...event, properties };
}
