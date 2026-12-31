"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import { captureFormServer } from "@/components/gpt_analytics/gpt_posthogServer";
import { sendAcknowledgement } from "@/components/gpt_acknowledge";
import { saveContact } from "@/components/gpt_contacts";
import { teamRecipients } from "@/components/gpt_teamInbox";
import { BOOKABLE_CAMPAIGNS, campaignAnswers, fieldsFor, isBudgetExempt, isPath, requestText, textAnswer, validateContact, validateFields, type Answers, type Errors, type PlanRequest, type PublicContext } from "./gpt_planConfig";

type Result =
  | { status: "accepted"; reference: string; qualified: boolean; whatsappUrl?: string }
  | { status: "invalid"; message: string; errors?: Errors; stage?: number }
  | { status: "failed" | "unconfirmed"; reference: string; message: string };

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
  if (!input || typeof input !== "object" || Array.isArray(input)) return { status: "invalid", message: "Please check your request and try again." };
  const raw = input as Record<string, unknown>;
  const startedAt = Date.now();
  const reject = (message: string, reason: "invalid_request" | "validation" | "rate_limit", errors: string[] = []) => {
    captureFormServer(raw.telemetry, "plan_request_rejected", { form: "plan_your_trip", request_type: raw.path, reason, field_ids: errors, error_count: errors.length });
    return { status: "invalid" as const, message };
  };
  // Bot traps never fabricate a received request.
  if (raw.company || !isPath(raw.path)) return { status: "invalid", message: "We could not send this request. Please contact us by email." };
  if (typeof raw.submissionId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(raw.submissionId)) {
    return reject("Please try sending your enquiry again.", "invalid_request");
  }
  const submissionId = raw.submissionId;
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
  const stageErrors = [
    validateFields(fieldsFor(raw.path, 0, answers), answers),
    validateFields(fieldsFor(raw.path, 1, answers), answers),
    validateContact(contact),
  ];
  const stage = stageErrors.findIndex(errors => Object.keys(errors).length > 0);
  if (stage !== -1) {
    const errors = stageErrors[stage];
    return { ...reject("Please review the highlighted details.", "validation", Object.keys(errors)), errors, stage };
  }
  // A bounded per-process abuse guard. A multi-instance deployment also needs an
  // upstream shared limiter; do not treat this as a distributed security service.
  const requestHeaders = await headers();
  const identity = createHash("sha256").update(requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown").digest("hex");
  const now = Date.now();
  for (const [key, value] of attempts) if (value.expires < now) attempts.delete(key);
  const attempt = attempts.get(identity) ?? { count: 0, expires: now + 600_000 };
  if (attempt.count >= 5 || attempts.size >= 5000) return reject("There have been several attempts. Please wait a little, or send your request by email.", "rate_limit");
  attempts.set(identity, { ...attempt, count: attempt.count + 1 });
  const reference = `TN-${submissionId.slice(0, 8).toUpperCase()}`;
  const request: PlanRequest = { path: raw.path, answers, contact, context, company: "" };
  const qualified = isBudgetExempt(raw.path, answers) || answers.budget !== "< $2k";
  const analyticsCampaign = raw.path === "campaign" ? BOOKABLE_CAMPAIGNS.find(item => item.title === textAnswer(answers, "campaign"))?.id : undefined;
  captureFormServer(raw.telemetry, "plan_request_validated", { form: "plan_your_trip", request_type: raw.path, campaign: analyticsCampaign, qualified });
  const text = requestText(request);
  const whatsappUrl = qualified ? `https://wa.me/2349124868201?text=${encodeURIComponent(text)}` : undefined;
  const deliveryResult = (status: "accepted" | "failed" | "unconfirmed", reason?: "not_configured" | "provider_failed" | "provider_unacknowledged") => {
    captureFormServer(raw.telemetry, "plan_delivery_result", {
      form: "plan_your_trip", request_type: raw.path, campaign: analyticsCampaign, qualified,
      status, delivery_route: reason === "not_configured" ? "unavailable" : status === "accepted" ? "primary" : "failed",
      reason, duration_ms: Date.now() - startedAt,
    });
  };
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Enquiry email configuration missing", { reference, variable: "RESEND_API_KEY" });
    deliveryResult("failed", "not_configured");
    return { status: "failed", reference, message: "Your enquiry was not sent. Email sending is temporarily unavailable." };
  }
  // Saved after the response, so the contact list can never delay or fail an enquiry.
  try {
    after(() => saveContact("enquiry", textAnswer(contact, "email"), textAnswer(contact, "name")));
  } catch { console.error("Enquiry contact was not scheduled", { reference }); }
  const to = teamRecipients();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `trip-enquiry/${submissionId}`,
      },
      body: JSON.stringify({
        from: "Top Nomads enquiries <info@topnomads.club>",
        to,
        reply_to: textAnswer(contact, "email"),
        subject: `Trip request ${reference}`,
        text: `Request reference: ${reference}\nQualification: ${qualified ? "Qualified" : "Not qualified"}\n\n${text}`,
        tags: [{ name: "enquiry_reference", value: reference }],
      }),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      const code = typeof error?.name === "string" && /^[a-z_]{1,64}$/.test(error.name) ? error.name : undefined;
      console.error("Enquiry email provider returned an error", { reference, status: response.status, code });
      if (response.status < 500 && ![408, 409].includes(response.status)) {
        deliveryResult("failed", "provider_failed");
        return { status: "failed", reference, message: "Your enquiry was not sent. Please try again." };
      }
    } else {
      const result = await response.json();
      if (typeof result?.id === "string" && /^[a-zA-Z0-9-]{1,80}$/.test(result.id)) {
        console.info("Enquiry email accepted by provider", { reference, providerId: result.id });
        deliveryResult("accepted");
        try {
          after(() => sendAcknowledgement(textAnswer(contact, "email"), { kind: "enquiry", reference, submissionId }));
        } catch { console.error("Enquiry acknowledgement was not scheduled", { reference }); }
        return { status: "accepted", reference, qualified, whatsappUrl };
      }
      console.error("Enquiry email provider acknowledgment was invalid", { reference });
    }
  } catch (error) {
    console.error("Enquiry email response was unconfirmed", {
      reference, cause: error instanceof Error && error.name === "TimeoutError" ? "timeout" : "transport_or_response",
    });
  }
  deliveryResult("unconfirmed", "provider_unacknowledged");
  return { status: "unconfirmed", reference, message: "We could not confirm that your enquiry was sent. Retry to check the same enquiry." };
}
