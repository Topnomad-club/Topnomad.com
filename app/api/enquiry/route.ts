import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  EMAIL_RE,
  ENQUIRY_FIELDS,
  ENQUIRY_TOPIC_LABELS,
  FORMS_RECIPIENT,
  type EnquiryTopic,
} from "@/lib/content";
import { sendFailureAlert } from "@/lib/notifyFailure";

/* ==========================================================================
   THE ENQUIRY ENDPOINT. One route behind the one form — see
   components/enquiry/. Every field EnquiryModal can send arrives here as a
   flat JSON object; this only knows `topic` by name, everything else is
   read generically so a new topic/field in lib/content.ts never needs a
   matching change here.

   REQUIRES `RESEND_API_KEY` IN THE ENVIRONMENT. Nothing here fabricates a
   success — a missing key or a failed send returns a real error and the
   client shows a real "that didn't send" message with a mailto fallback,
   never a fake confirmation. See the client for why that matters.

   FIXED, 18 SEPT — THIS ROUTE USED TO REJECT ACADEMY AND GENERAL. The label
   lookup below used to be built from `ENQUIRY_TOPICS`, which is the
   SELECTABLE-DROPDOWN subset (just "service" as of 16 Sept), not the full
   set of real topics EnquiryPage.tsx actually accepts. A visitor arriving
   via the Academy CTA or the Closing/Footer "Send an Enquiry" button — both
   entirely valid, both rendering their own correct form — would submit a
   perfectly valid name and email and be told "Missing required fields",
   because their topic had no entry in that lookup at all. `ENQUIRY_TOPIC_LABELS`
   (lib/content.ts) is the full set both this route and the client read from
   now, so this can't happen again for a topic that genuinely exists. */
const TOPIC_LABEL = ENQUIRY_TOPIC_LABELS;

/* Fields that are never topic-specific — everything else in the body is
   read back as "whatever the form asked for this topic". */
const CORE_KEYS = new Set(["topic", "name", "email", "phone", "message", "company"]);

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  /* Server-side honeypot check — the client already short-circuits on this,
     but a request can always skip the client. Respond as if it succeeded so
     a bot learns nothing about what tripped it. */
  if (body.company) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const topic = body.topic as EnquiryTopic;

  if (!name || !email || !TOPIC_LABEL[topic]) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  /* THE TOPIC'S OWN REQUIRED FIELDS — new, 18 Sept. Until now this route
     checked name and email and stopped; whatever ENQUIRY_FIELDS[topic]
     asked for beyond that (which service, how many people, a business
     name) was read back generically into the email if present and simply
     omitted if not — a visitor could leave "Which service" unselected and
     the team would receive an enquiry with no service on it at all. The
     `required` flag on EnquiryField (lib/content.ts) is the one place this
     is now decided; EnquiryPage.tsx's `required` attribute and this check
     read the exact same flag, so a request that slips past the browser
     (or skips it entirely, direct-posting to this route) is still held to
     the same rule the form itself shows. */
  const missingField = ENQUIRY_FIELDS[topic]?.find(
    (f) => f.required && !String(body[f.key] ?? "").trim()
  );
  if (missingField) {
    return NextResponse.json(
      { error: `Missing required field: ${missingField.label}.` },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — enquiry could not be sent.");
    return NextResponse.json({ error: "Not configured." }, { status: 500 });
  }

  const extra = Object.entries(body).filter(
    ([k, v]) => !CORE_KEYS.has(k) && v && String(v).trim()
  );

  const lines = [
    `Topic: ${TOPIC_LABEL[topic]}`,
    `Name: ${name}`,
    `Email: ${email}`,
    body.phone ? `Phone: ${body.phone}` : null,
    ...extra.map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`),
    body.message ? `\nMessage:\n${body.message}` : null,
  ].filter(Boolean);

  const esc = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#0b0b0b">
${lines.map((l) => `<p style="margin:0 0 8px">${esc(String(l)).replace(/\n/g, "<br/>")}</p>`).join("\n")}
</div>`;

  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      // Verified domain sender, per revision item 12 — requires topnomads.club
      // to be verified in the Resend dashboard; sends fail until it is.
      from: "Top Nomads enquiries <info@topnomads.club>",
      to: FORMS_RECIPIENT,
      replyTo: email,
      subject: `New enquiry: ${TOPIC_LABEL[topic]} (${name})`,
      text: lines.join("\n"),
      html,
    });
    if (error) {
      console.error("Resend error:", error);
      await sendFailureAlert(resend, "Enquiry", error.message ?? "Resend returned an error", body);
      return NextResponse.json({ error: "Send failed." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Enquiry send failed:", err);
    await sendFailureAlert(
      resend,
      "Enquiry",
      err instanceof Error ? err.message : "Unknown error",
      body
    );
    return NextResponse.json({ error: "Send failed." }, { status: 502 });
  }
}
