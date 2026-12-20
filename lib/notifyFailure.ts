import { Resend } from "resend";
import { FORMS_RECIPIENT } from "@/lib/content";

/* ==========================================================================
   FORM-FAILURE ALERTS — client, 19 Sept: "All forms... if the messages
   fail for some reason it's handled gracefully and the email gets a
   specialized email that the form failed." Every form route already sends
   its real submission to FORMS_RECIPIENT; this is the second line, called
   when that first send comes back with an error or throws.

   Reuses the SAME Resend client already constructed in the calling route,
   not a fresh one — a send FAILURE is not the same situation as a MISSING
   key. Each route's own "RESEND_API_KEY is not set" branch returns before
   ever constructing a client, and has no channel left to alert through at
   all (there is nothing in this project to send an alert WITH); this
   function only ever runs on the other kind of failure, where the key and
   client are already known-good and only the one send attempt failed —
   a Resend-side error, a network blip, a malformed field.

   The raw submission is included in the alert so a bug in the nice HTML
   email doesn't also cost the team the lead itself — the plain values
   still arrive, just in a plainer envelope. */
export async function sendFailureAlert(
  resend: Resend,
  form: string,
  reason: string,
  raw: Record<string, unknown>
) {
  try {
    const lines = Object.entries(raw)
      .filter(([, v]) => v !== undefined && v !== null && String(v).trim())
      .map(([k, v]) => `${k}: ${v}`);

    await resend.emails.send({
      from: "Top Nomads system <info@topnomads.club>",
      to: FORMS_RECIPIENT,
      subject: `⚠️ ${form} form failed to send`,
      text: [
        `A visitor's ${form} submission could not be delivered normally.`,
        `Reason: ${reason}`,
        "",
        "Raw submission (so the lead isn't lost):",
        ...(lines.length ? lines : ["(no fields were present on the request)"]),
      ].join("\n"),
    });
  } catch (err) {
    /* The alert itself failing means Resend is unreachable outright, not
       just the one earlier send — nothing left to do but log it. This is
       the one genuinely unrecoverable case: no email channel, and nothing
       else in this project to fall back to. */
    console.error(`Failure-alert email for ${form} also failed to send:`, err);
  }
}
