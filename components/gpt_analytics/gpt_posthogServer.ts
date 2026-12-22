import { randomUUID } from "node:crypto";
import { PostHog } from "posthog-node";

let client: PostHog | null = null;
let warned = false;

/* Server-only. Returns null when PostHog is not configured. After capturing,
   callers must `await posthog.flush().catch(() => {})` before returning. */
export function getPostHogClient(): PostHog | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (!warned && process.env.NODE_ENV !== "production") {
      warned = true;
      const missing = token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
    }
    return null;
  }

  client ??= new PostHog(token, {
    host,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
    enableExceptionAutocapture: true,
  });

  return client;
}

/* Captures for the visitor named by the posthog-js tracing headers, or personless
   when they are absent. Never fails the caller. */
export async function captureServerEvent(requestHeaders: Headers, event: string, properties: Record<string, unknown>) {
  try {
    const posthog = getPostHogClient();
    if (!posthog) return;
    const distinctId = requestHeaders.get("x-posthog-distinct-id");
    const sessionId = requestHeaders.get("x-posthog-session-id");
    posthog.capture({
      distinctId: distinctId || randomUUID(),
      event,
      properties: {
        ...properties,
        ...(sessionId ? { $session_id: sessionId } : {}),
        ...(distinctId ? {} : { $process_person_profile: false }),
      },
    });
    await posthog.flush();
  } catch {
    // Analytics must never affect the request.
  }
}
