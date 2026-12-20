import { NextResponse } from "next/server";
import { Resend } from "resend";
import { APPLY_MIN_QUALIFYING_BUDGET, EMAIL_RE, FORMS_RECIPIENT } from "@/lib/content";
import { sendFailureAlert } from "@/lib/notifyFailure";

/* ==========================================================================
   /apply's endpoint. Mirrors app/api/enquiry/route.ts — same env var, same
   "never fabricate success" rule — but this one also carries the actual
   qualification decision, not just a send/fail result.

   THE GATE LIVES ON THE SERVER, NOT JUST IN THE UI. The client already
   skips straight to a result screen if this request fails (so a network
   error never strands a visitor on a spinner), but that fallback has to
   apply the SAME rule this route does — both read APPLY_MIN_QUALIFYING_BUDGET
   from lib/content.ts so the two can never quietly disagree about who
   qualifies. */

const CORE_KEYS = new Set([
  "name",
  "email",
  "whatsapp",
  "traveller_type",
  "destinations",
  "group_size",
  "purpose",
  "concerns",
  "budget",
  "concierge",
  "premium",
  "timestamp",
]);

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const whatsapp = (body.whatsapp ?? "").trim();
  const budget = (body.budget ?? "").trim();

  /* WhatsApp/Telegram made optional per strategy review item 13, 15 Sept:
     "email should be the only required contact field" across every lead
     form on the site. `whatsapp` is still read and forwarded below when
     given, but no longer gates the request — must match the client-side
     validator in components/apply/ApplyPage.tsx or a visitor who passes
     the form gets a server error the UI never warned them about. */
  if (!name || !email || !budget) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const routing = budget === APPLY_MIN_QUALIFYING_BUDGET ? "NOT_VALIDATED" : "VALIDATED";

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — application could not be sent.");
    /* The routing decision still stands even if the notification email
       cannot send — a visitor who qualifies should still see the booking
       link. What fails silently here is OUR copy of the record, not
       theirs; worth alerting on separately, not worth blocking them for. */
    return NextResponse.json({ ok: true, routing });
  }

  const extra = Object.entries(body).filter(
    ([k, v]) => !CORE_KEYS.has(k) && v && String(v).trim()
  );

  const lines = [
    `Routing: ${routing}`,
    `Name: ${name}`,
    `Email: ${email}`,
    whatsapp ? `WhatsApp/Telegram: ${whatsapp}` : null,
    body.traveller_type ? `Traveller type: ${body.traveller_type}` : null,
    body.destinations ? `Destinations: ${body.destinations}` : null,
    body.group_size ? `Group size: ${body.group_size}` : null,
    body.purpose ? `Trip purpose: ${body.purpose}` : null,
    body.concerns ? `Concerns: ${body.concerns}` : null,
    `Budget: ${budget}`,
    body.concierge ? `Concierge importance: ${body.concierge}` : null,
    body.premium ? `Premium services: ${body.premium}` : null,
    ...extra.map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`),
  ].filter(Boolean);

  const esc = (v: string) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#0b0b0b">
${lines.map((l) => `<p style="margin:0 0 8px">${esc(String(l))}</p>`).join("\n")}
</div>`;

  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      // Verified domain sender, per revision item 12 — requires topnomads.club
      // to be verified in the Resend dashboard; sends fail until it is.
      from: "Top Nomads applications <info@topnomads.club>",
      to: FORMS_RECIPIENT,
      replyTo: email,
      subject: `New application: ${routing === "VALIDATED" ? "qualified" : "not qualified"} (${name})`,
      text: lines.join("\n"),
      html,
    });
    if (error) {
      console.error("Resend error:", error);
      await sendFailureAlert(resend, "Application", error.message ?? "Resend returned an error", body);
    }
  } catch (err) {
    console.error("Application email failed to send:", err);
    await sendFailureAlert(
      resend,
      "Application",
      err instanceof Error ? err.message : "Unknown error",
      body
    );
  }

  /* The routing decision returns regardless of whether the notification
     email itself succeeded — see the comment above. */
  return NextResponse.json({ ok: true, routing });
}
