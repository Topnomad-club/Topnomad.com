import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { after } from "next/server";

/* Server-only. A private provider for PostHog Logs: it is not registered globally
   and console output is not bridged, so only logServerOutcome() lines are sent. */
let provider: LoggerProvider | null = null;
let warned = false;

function getProvider(): LoggerProvider | null {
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

  provider ??= new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "topnomad-com" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          timeoutMillis: 2000,
        }),
      }),
    ],
  });

  return provider;
}

/* Fixed messages and low-risk attributes only: never contact details or free text.
   Sends after the response, and never fails the caller. */
export function logServerOutcome(requestHeaders: Headers, level: "info" | "warn" | "error", message: string, attributes: Record<string, string | boolean>) {
  try {
    const current = getProvider();
    if (!current) return;
    const distinctId = requestHeaders.get("x-posthog-distinct-id");
    const sessionId = requestHeaders.get("x-posthog-session-id");
    current.getLogger("topnomad-com").emit({
      severityNumber: { info: SeverityNumber.INFO, warn: SeverityNumber.WARN, error: SeverityNumber.ERROR }[level],
      severityText: level.toUpperCase(),
      body: message,
      attributes: {
        ...attributes,
        ...(distinctId ? { posthogDistinctId: distinctId } : {}),
        ...(sessionId ? { sessionId } : {}),
      },
    });
    // Serverless functions can freeze before the batch timer fires.
    after(() => current.forceFlush().catch(() => {}));
  } catch {
    // Logging must never affect the request.
  }
}
