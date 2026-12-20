import { NextResponse } from "next/server";
import { Resend } from "resend";
import { EMAIL_RE, FORMS_RECIPIENT } from "@/lib/content";
import { sendFailureAlert } from "@/lib/notifyFailure";

/* ==========================================================================
   THE NEWSLETTER ENDPOINT — strategy review item 17 / founder's revision
   list item 4.iii (16 Sept). Behind the zero-commitment opt-in in
   components/newsletter/ — the landing-page pop-up and the Footer's inline
   copy both post here. Modelled closely on app/api/enquiry/route.ts: same
   honeypot handling, same email validation, same failure behaviour.

   THIS NOTIFIES THE TEAM BY EMAIL — IT DOES NOT SUBSCRIBE ANYONE TO A REAL
   LIST. There is no mailing-list/broadcast provider (Mailchimp, Klaviyo,
   Resend Audiences, or similar) wired up in this project, and this route
   does not invent one. Every submission becomes one email to FORMS_RECIPIENT
   that the team can add to an actual list by hand until a real provider is
   chosen. Do not describe this route as "subscribing" anyone anywhere in
   the client-facing copy (see lib/content.ts NEWSLETTER) — it emails the
   team, nothing more.

   REQUIRES `RESEND_API_KEY` IN THE ENVIRONMENT. Nothing here fabricates a
   success — a missing key or a failed send returns a real error and the
   client shows a real "that didn't send" message, never a fake
   confirmation. See app/api/enquiry/route.ts for the same rule and why it
   matters. */

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  /* Server-side honeypot check, identical pattern to the enquiry route —
     the client already short-circuits on this, but a request can always
     skip the client. Respond as if it succeeded so a bot learns nothing
     about what tripped it. */
  if (body.company) {
    return NextResponse.json({ ok: true });
  }

  const email = (body.email ?? "").trim();

  if (!email) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set — newsletter signup could not be sent.");
    return NextResponse.json({ error: "Not configured." }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  try {
    const { error } = await resend.emails.send({
      // Verified domain sender, same as the enquiry route — requires
      // topnomads.club to stay verified in the Resend dashboard, or sends
      // fail until it is.
      from: "Top Nomads newsletter <info@topnomads.club>",
      to: FORMS_RECIPIENT,
      replyTo: email,
      subject: `New newsletter signup: ${email}`,
      text: [
        "New zero-commitment newsletter opt-in.",
        "",
        `Email: ${email}`,
        "",
        "This is a notification email only. There is no mailing-list provider",
        "connected yet, so add this address to a real list by hand.",
      ].join("\n"),
    });
    if (error) {
      console.error("Resend error:", error);
      await sendFailureAlert(resend, "Newsletter", error.message ?? "Resend returned an error", {
        email,
      });
      return NextResponse.json({ error: "Send failed." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Newsletter signup send failed:", err);
    await sendFailureAlert(
      resend,
      "Newsletter",
      err instanceof Error ? err.message : "Unknown error",
      { email }
    );
    return NextResponse.json({ error: "Send failed." }, { status: 502 });
  }
}
