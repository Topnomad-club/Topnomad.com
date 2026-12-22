import { after } from "next/server";
import { PostHog } from "posthog-node";
import { POSTHOG_EVENTS, readAnalyticsContext, safeAnalyticsProperties } from "./gpt_posthogSchema";

let client: PostHog | undefined;

/** Capture only browser-opt-out-checked, anonymous client context. No form answers. */
export function captureFormServer(context: unknown, event: string, properties: Record<string, unknown>) {
  const identity = readAnalyticsContext(context);
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!identity || !token || !host || !POSTHOG_EVENTS.has(event)) return;
  const safe = safeAnalyticsProperties({ ...properties, attempt_id: identity.attemptId, source: "server" });
  try {
    // Run after the form response. The singleton is flushed, never shut down
    // per request, so concurrent Vercel requests cannot close each other's client.
    after(async () => {
      try {
        client ??= new PostHog(token, { host, flushAt: 1, flushInterval: 0, requestTimeout: 2000, fetchRetryCount: 0, disableGeoip: true });
        client.capture({ distinctId: identity.distinctId, event, properties: { ...safe, $session_id: identity.sessionId }, options: { process_person_profile: false } });
        await client.flush();
      } catch { console.error("[gpt_posthog] Form analytics delivery failed."); }
    });
  } catch { /* Missing request scope or disabled analytics must not affect delivery. */ }
}
