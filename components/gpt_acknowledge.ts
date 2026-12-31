import { SITE_URL } from "@/data/gpt_indexing";
import { SITE_CONTACT } from "@/data/gpt_siteContact";

type Acknowledgement = { kind: "newsletter" } | { kind: "enquiry"; reference: string; submissionId: string };

function wording(input: Acknowledgement) {
  if (input.kind === "newsletter") return {
    subject: "You are on the Top Nomads list",
    heading: "You are on the list.",
    lines: ["Thank you for signing up. We will email you travel news and future departures.", "Changed your mind, or was this not you? Reply with “unsubscribe” and we will remove you."],
    action: { label: "See current trips", href: `${SITE_URL}/campaigns` },
  };
  return {
    subject: `We received your enquiry (${input.reference})`,
    heading: "We received your enquiry.",
    lines: [`Your reference is ${input.reference}. Our team will review your request and reply using the contact details you gave us.`,
      "Nothing is booked yet. We confirm dates, availability and price with you first.", "To add or change something, reply to this email.", "If you did not send this enquiry, please reply and tell us."],
    action: { label: "Message us on WhatsApp", href: SITE_CONTACT.whatsapp },
  };
}

/** Tells the visitor their message arrived. Contains nothing they typed, so the
 * form cannot be used to send someone else's words to a stranger. */
export async function sendAcknowledgement(address: string, input: Acknowledgement): Promise<void> {
  try {
    const { subject, heading, lines, action } = wording(input);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json",
        ...(input.kind === "enquiry" ? { "Idempotency-Key": `enquiry-receipt/${input.submissionId}` } : {}),
      },
      body: JSON.stringify({
        from: "Top Nomads <info@topnomads.club>", to: [address], reply_to: SITE_CONTACT.email, subject,
        ...(input.kind === "newsletter" ? { headers: { "List-Unsubscribe": `<mailto:${SITE_CONTACT.email}?subject=unsubscribe>` } } : {}),
        text: [heading, ...lines, `${action.label}: ${action.href}`, `Top Nomads\n${SITE_CONTACT.email}\n${SITE_CONTACT.phone}`].join("\n\n"),
        html: `<div style="background:#f6f3ed;padding:32px 16px;font-family:Raleway,Arial,sans-serif;color:#0b0b0b"><div style="max-width:520px;margin:0 auto">`
          + `<img src="${SITE_URL}/brand/gpt_logo_h_color.png" alt="Top Nomads" width="140" style="display:block;width:140px;height:auto;margin:0 0 28px">`
          + `<h1 style="font-size:26px;line-height:1.2;font-weight:600;margin:0 0 16px">${heading}</h1>`
          + lines.map(line => `<p style="font-size:16px;line-height:1.6;margin:0 0 14px">${line}</p>`).join("")
          + `<p style="margin:24px 0 32px"><a href="${action.href}" style="display:inline-block;background:#0b0b0b;color:#f6f3ed;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:15px;font-weight:600">${action.label}</a></p>`
          + `<p style="font-size:13px;line-height:1.6;color:#55524c;margin:0">Top Nomads<br>${SITE_CONTACT.email}<br>${SITE_CONTACT.phone}</p></div></div>`,
      }),
    });
    if (!response.ok) console.error(`Acknowledgement (${input.kind}) failed: HTTP ${response.status}`);
  } catch { console.error(`Acknowledgement (${input.kind}) could not be sent.`); }
}
