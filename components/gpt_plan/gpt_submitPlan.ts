"use server";

import { createHash, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import { captureFormServer } from "@/components/gpt_analytics/gpt_posthogServer";
import { BOOKABLE_CAMPAIGNS, campaignAnswers, fieldsFor, isBudgetExempt, isPath, requestText, textAnswer, validateContact, validateFields, type Answers, type PlanRequest, type PublicContext } from "./gpt_planConfig";

type Result = { ok: true; reference: string; qualified: boolean; delivered: boolean; whatsappUrl?: string } | { ok: false; message: string };
const attempts = new Map<string, { count: number; expires: number }>();

function safeAnswers(value: unknown): Answers | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > 40) return null;
  const answers: Answers = {};
  for (const [key, item] of entries) {
    if (!/^[a-zA-Z]{1,30}$/.test(key)) return null;
    if (typeof item === "string" && item.length <= 1500) answers[key] = item.trim();
    else if (Array.isArray(item) && item.length <= (key === "destination" ? APPLY_COUNTRIES.length : 12) && item.every((part) => typeof part === "string" && part.length <= 80)) answers[key] = item;
    else return null;
  }
  return answers;
}

export async function submitPlan(input: unknown): Promise<Result> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, message: "Please check your request and try again." };
  const raw = input as Record<string, unknown>;
  const startedAt = Date.now();
  const reject = (message: string, reason: "invalid_request" | "validation" | "rate_limit", errors: string[] = []) => {
    captureFormServer(raw.telemetry, "plan_request_rejected", { form: "plan_your_trip", request_type: raw.path, reason, field_ids: errors, error_count: errors.length });
    return { ok: false as const, message };
  };
  // Bot traps never fabricate a received request.
  if (raw.company || !isPath(raw.path)) return { ok: false, message: "We could not send this request. Please contact us by email." };
  const submittedAnswers = safeAnswers(raw.answers);
  const contact = safeAnswers(raw.contact);
  if (!submittedAnswers || !contact) return reject("Some answers could not be read. Please check your request.", "invalid_request");
  const context: PublicContext = {};
  if (raw.context && typeof raw.context === "object") {
    for (const key of ["type", "campaign", "tour", "service", "region", "destination", "interest", "dest"] as const) {
      const value = (raw.context as Record<string, unknown>)[key];
      if (typeof value === "string" && value.length <= 500) context[key] = value;
    }
  }
  const answers = campaignAnswers(raw.path, submittedAnswers, context);
  const errors = { ...validateFields(fieldsFor(raw.path, 0, answers), answers), ...validateFields(fieldsFor(raw.path, 1, answers), answers), ...validateContact(contact) };
  if (Object.keys(errors).length) return reject("Please review your trip and contact details before sending.", "validation", Object.keys(errors));
  // A bounded per-process abuse guard. A multi-instance deployment also needs an
  // upstream shared limiter; do not treat this as a distributed security service.
  const requestHeaders = await headers();
  const identity = createHash("sha256").update(requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown").digest("hex");
  const now = Date.now();
  for (const [key, value] of attempts) if (value.expires < now) attempts.delete(key);
  const attempt = attempts.get(identity) ?? { count: 0, expires: now + 600_000 };
  if (attempt.count >= 5 || attempts.size >= 5000) return reject("There have been several attempts. Please wait a little, or send your request by email.", "rate_limit");
  attempts.set(identity, { ...attempt, count: attempt.count + 1 });
  const reference = `TN-${randomUUID().slice(0, 8).toUpperCase()}`;
  const request: PlanRequest = { path: raw.path, answers, contact, context, company: "" };
  const qualified = isBudgetExempt(raw.path, answers) || answers.budget !== "< $2k";
  const analyticsCampaign = raw.path === "campaign" ? BOOKABLE_CAMPAIGNS.find(item => item.title === textAnswer(answers, "campaign"))?.id : undefined;
  captureFormServer(raw.telemetry, "plan_request_validated", { form: "plan_your_trip", request_type: raw.path, campaign: analyticsCampaign, qualified });
  const text = requestText(request);
  const whatsappUrl = qualified ? `https://wa.me/2349124868201?text=${encodeURIComponent(text)}` : undefined;
  const outcome = { ok: true as const, reference, qualified, whatsappUrl };
  const deliveryResult = (delivered: boolean, delivery_route: "primary" | "fallback" | "unavailable" | "failed", reason?: "not_configured" | "provider_failed") => {
    captureFormServer(raw.telemetry, "plan_delivery_result", { form: "plan_your_trip", request_type: raw.path, campaign: analyticsCampaign, qualified, delivered, delivery_route, reason, duration_ms: Date.now() - startedAt });
    return { ...outcome, delivered };
  };
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Plan My Trip email is unavailable: RESEND_API_KEY is missing.", { reference });
    return deliveryResult(false, "unavailable", "not_configured");
  }
  const to = [process.env.TOP_NOMAD_FORMS_RECIPIENT || "topnomadsclub@gmail.com"];
  const details = `Request reference: ${reference}\nQualification: ${qualified ? "Qualified" : "Not qualified"}\n\n${text}`;

  async function notify(message: { from: string; subject: string; text: string; reply_to?: string }, timeout: number) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(timeout),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...message, to }),
    });
    // Resend names the cause (bad key, unverified sender domain); the log is useless without it.
    if (!response.ok) throw new Error(`Resend HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("id" in result) || typeof result.id !== "string" || !result.id) throw new Error("Delivery not acknowledged");
  }

  try {
    await notify({
      from: "Top Nomads enquiries <info@topnomads.club>",
      reply_to: textAnswer(contact, "email"),
      subject: `Trip request ${reference}`,
      text: details,
    }, 9000);
    return deliveryResult(true, "primary");
  } catch (error) {
    console.error("Plan My Trip primary notification failed; trying the fallback.", { reference, cause: String(error) });
  }

  // Match v1's failure notification with the validated enquiry attached.
  // An unconfirmed attempt can result in a duplicate, so both use the same reference.
  try {
    await notify({
      from: "Top Nomads system <info@topnomads.club>",
      subject: `Trip request ${reference}: primary email failed`,
      text: `The initial notification was not acknowledged. Check for the same reference before responding.\n\n${details}`,
    }, 3000);
    return deliveryResult(true, "fallback");
  } catch (error) {
    console.error("Plan My Trip fallback notification also failed.", { reference, cause: String(error) });
    return deliveryResult(false, "failed", "provider_failed");
  }
}
