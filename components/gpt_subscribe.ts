"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { captureFormServer } from "./gpt_analytics/gpt_posthogServer";
import { sendAcknowledgement } from "./gpt_acknowledge";
import { saveContact } from "./gpt_contacts";
import { teamRecipients } from "./gpt_teamInbox";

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

  const alertTeam = async (text: string) => {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Top Nomads updates <info@topnomads.club>", to: teamRecipients(), reply_to: email, subject: "Newsletter signup", text }),
    });
    if (!await acknowledged(response)) throw new Error(`HTTP ${response.status}`);
  };
  const reason = (error: unknown) => error instanceof Error ? error.message : "unknown";

  const saved = await saveContact("newsletter", email);
  if (saved) {
    // The signup is already safe, so both emails follow the response.
    // Someone who was already subscribed does not trigger them again.
    if (saved === "new") try {
      after(async () => {
        await alertTeam(`${email} signed up for travel news and future departures.\n\nThey are in the Newsletter group in Resend.`)
          .catch(error => console.error(`Newsletter team alert failed: ${reason(error)}`));
        await sendAcknowledgement(email, { kind: "newsletter" });
      });
    } catch { console.error("Newsletter emails were not scheduled."); }
    delivery(true, "audience");
    return { ok: true, message: "You are on the list. We will be in touch." };
  }

  // Fallback: tell the team, so a signup is never silently dropped if the
  // contact list refuses it.
  try {
    await alertTeam(`${email} asked to receive travel news and future departures.\n\nThey could not be added to Resend automatically. Please add them by hand.`);
    delivery(true, "team_request");
    return { ok: true, message: "Your signup request has been sent to our team. We will be in touch." };
  } catch (error) {
    delivery(false, "failed", "provider_failed");
    console.error(`Newsletter fallback notification failed: ${reason(error)}`);
    return { ok: false, message: "We could not add you just now. Please email us instead." };
  }
}
