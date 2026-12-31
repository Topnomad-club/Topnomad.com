import { SITE_CONTACT } from "@/data/gpt_siteContact";

const DEFAULT_RECIPIENTS = ["topnomadsclub@gmail.com", SITE_CONTACT.email];

/** Everyone alerted about enquiries and signups. TOP_NOMAD_FORMS_RECIPIENT
 * replaces the defaults and accepts several addresses separated by commas. */
export function teamRecipients(): string[] {
  const configured = (process.env.TOP_NOMAD_FORMS_RECIPIENT ?? "").split(/[\s,;]+/)
    .filter(address => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(address));
  return [...new Set((configured.length ? configured : DEFAULT_RECIPIENTS).map(address => address.toLowerCase()))].slice(0, 20);
}
