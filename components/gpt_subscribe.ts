"use server";

import { headers } from "next/headers";
import { captureFormServer } from "./gpt_analytics/gpt_posthogServer";

export type SubscribeResult = { ok: true; message: string } | { ok: false; message: string };

const attempts = new Map<string, { count: number; expires: number }>();

// Deliberately permissive but anchored: one @, a dot in the domain, no spaces.
const EMAIL = /^[^\s@]{1,64}@[^\s@.]+(\.[^\s@.]+)+$/;

async function acknowledged(response: Response): Promise<boolean> {
  if (!response.ok) return false;
  const result: unknown = await response.json();
  return Boolean(result && typeof result === "object" && "id" in result && typeof result.id === "string" && result.id);
}

export async function subscribe(input: unknown): Promise<SubscribeResult> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, message: "Please check your email address and try again." };
  const raw = input as Record<string, unknown>;
  const delivery = (delivered: boolean, delivery_route: "audience" | "team_request" | "unavailable" | "failed", reason?: string) =>
    captureFormServer(raw.telemetry, "newsletter_delivery_result", { form: "newsletter", delivered, delivery_route, reason });
  // Bot trap: a filled honeypot never reports success it did not perform.
  if (raw.company) return { ok: false, message: "We could not add you just now. Please email us instead." };

  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    captureFormServer(raw.telemetry, "newsletter_request_rejected", { form: "newsletter", reason: "validation", field_ids: ["email"] });
    return { ok: false, message: "Please enter a valid email address." };
  }

  // Bounded per-process guard, matching gpt_submitPlan. A multi-instance
  // deployment still needs an upstream shared limiter.
  const requestHeaders = await headers();
  const identity = (requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown");
  const now = Date.now();
  for (const [entry, value] of attempts) if (value.expires < now) attempts.delete(entry);
  const attempt = attempts.get(identity) ?? { count: 0, expires: now + 600_000 };
  if (attempt.count >= 5 || attempts.size >= 5000) {
    captureFormServer(raw.telemetry, "newsletter_request_rejected", { form: "newsletter", reason: "rate_limit" });
    return { ok: false, message: "There have been several attempts. Please wait a little and try again." };
  }
  attempts.set(identity, { ...attempt, count: attempt.count + 1 });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    delivery(false, "unavailable", "not_configured");
    console.error("Newsletter signup is unavailable: RESEND_API_KEY is missing.");
    return { ok: false, message: "Updates are not available right now. Please email us instead." };
  }

  // Preferred path: Resend's hosted contact list. No database of our own, and
  // it carries the unsubscribe state required for marketing email.
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (audienceId) {
    try {
      const response = await fetch(`https://api.resend.com/audiences/${audienceId}/contacts`, {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email, unsubscribed: false }),
      });
      // Resend treats an existing contact as a success; so do we, because
      // telling someone they are "already subscribed" leaks list membership.
      if (await acknowledged(response)) {
        delivery(true, "audience");
        return { ok: true, message: "You are on the list. We will be in touch." };
      }
      console.error(`Newsletter audience signup failed: HTTP ${response.status}`);
    } catch {
      console.error("Newsletter audience signup failed to reach Resend.");
    }
  }

  // Fallback: tell the team, so a signup is never silently dropped while the
  // audience is being set up.
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Top Nomads updates <info@topnomads.club>",
        to: [process.env.TOP_NOMAD_FORMS_RECIPIENT || "topnomadsclub@gmail.com"],
        reply_to: email,
        subject: "Newsletter signup",
        text: `${email} asked to receive travel news and future departures.`,
      }),
    });
    if (!await acknowledged(response)) throw new Error(`HTTP ${response.status}`);
    delivery(true, "team_request");
    return { ok: true, message: "Your signup request has been sent to our team. We will be in touch." };
  } catch (error) {
    delivery(false, "failed", "provider_failed");
    console.error(`Newsletter fallback notification failed: ${error instanceof Error ? error.message : "unknown"}`);
    return { ok: false, message: "We could not add you just now. Please email us instead." };
  }
}
