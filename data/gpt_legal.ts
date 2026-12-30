export const PRIVACY_PATH = "/privacy";
export const TERMS_PATH = "/terms";
export const COOKIE_POLICY_PATH = "/privacy#cookies";

export const LEGAL_PAGES = {
  gpt_privacy: {
    path: PRIVACY_PATH,
    title: "Privacy Policy",
    description: "How Top Nomads handles website, travel enquiry, booking and newsletter information, and how to exercise your privacy rights.",
  },
  gpt_terms: {
    path: TERMS_PATH,
    title: "Terms and Conditions",
    description: "Terms for using Top Nomads and making a travel enquiry, including quotes, bookings, visas, cancellations and refunds.",
  },
} as const;

export type LegalPageId = keyof typeof LEGAL_PAGES;

export function isLegalPage(value: string): value is LegalPageId {
  return value === "gpt_privacy" || value === "gpt_terms";
}
