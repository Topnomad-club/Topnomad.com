// Verified local project inputs: topnomad-site/lib/content.ts (CONTACT/SOCIALS)
// and the supplied Singapore/Thailand campaign's approved WhatsApp number.
export const SITE_CONTACT = {
  email: "info@topnomads.club",
  phone: "+234 912 486 8201",
  whatsapp: "https://wa.me/2349124868201",
  planHref: "/plan",
  newsletterHref: "mailto:info@topnomads.club?subject=Newsletter%20request&body=Hello%20Top%20Nomads%2C%0A%0APlease%20send%20me%20your%20travel%20news%20and%20campaign%20updates.%0A",
} as const;

export const SITE_SOCIALS = [
  { name: "Instagram", href: "https://www.instagram.com/topnomadsclub/?hl=en", glyph: "instagram" },
  { name: "Facebook", href: "https://www.facebook.com/share/1DVVZpCFpr/?mibextid=wwXIfr", glyph: "facebook" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/topnomadsclub", glyph: "linkedin" },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCmrIweg7jXTPG8lwX44tr-A", glyph: "youtube" },
] as const;
