import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Creating the client at startup turns on uncaught exception autocapture.
    const { getPostHogClient } = await import("./components/gpt_analytics/gpt_posthogServer");
    getPostHogClient();
  }
}

/* Errors thrown by Server Components, Route Handlers and Server Actions. */
export const onRequestError: Instrumentation.onRequestError = async (error, request) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { getPostHogClient } = await import("./components/gpt_analytics/gpt_posthogServer");
  const header = (name: string) => [request.headers[name]].flat()[0];
  const sessionId = header("x-posthog-session-id");

  await getPostHogClient()
    ?.captureExceptionImmediate(error, {
      distinctId: header("x-posthog-distinct-id"),
      properties: sessionId ? { $session_id: sessionId } : {},
    })
    .catch(() => {});
};
