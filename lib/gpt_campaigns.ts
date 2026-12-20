export type CampaignService = "flights" | "visas" | "hotels" | "tours" | "transfers";

export type CampaignJourneyCard = {
  id: string;
  kind: "destination" | "summary";
  title: string;
  days: number;
  description: string;
  surface: "savanna" | "terracotta" | "gold";
  image?: { src: string; alt: string; position?: string };
};

export type Campaign = {
  slug: string;
  title: string;
  titleLines: string[];
  dateLabel: string;
  promise: string;
  introduction: string;
  days: number;
  price: number;
  depositPercent?: number;
  balanceDate?: string;
  refundNote?: string;
  countries?: string[];
  region?: "Asia" | "North America";
  departureMonths?: number[];
  dateNote?: string;
  archived?: boolean;
  inclusionsConfirmed?: boolean;
  whatsappNumber: string;
  hero: { src: string; alt: string; width: number; height: number; illustrative?: boolean };
  journey: CampaignJourneyCard[];
  journeyIntroduction: string;
  handledLead: string;
  handledDescription: string;
  services: { id: CampaignService; label: string }[];
};

const singaporeThailand: Campaign = {
  archived: true,
  inclusionsConfirmed: true,
  slug: "singapore-thailand-december-2026",
  title: "Singapore & Thailand",
  titleLines: ["Singapore &", "Thailand"],
  dateLabel: "December 2026 · Group trip",
  promise: "11 days. One trip.",
  introduction: "Flights, hotels, visas and tours handled. You just pack.",
  days: 11,
  price: 5_500_000,
  depositPercent: 50,
  balanceDate: "2026-12-01",
  whatsappNumber: "2349124868201",
  hero: {
    src: "/assets/gpt_campaign_singapore_hero.webp",
    alt: "Singapore's Marina Bay waterfront and lotus-shaped museum in the evening light.",
    width: 1672,
    height: 941,
  },
  journey: [
    {
      id: "singapore",
      kind: "destination",
      title: "Singapore",
      days: 6,
      description: "Marina Bay, Sentosa and street food.",
      surface: "savanna",
      image: {
        src: "/assets/gpt_campaign_singapore_journey.jpg",
        alt: "Marina Bay Sands and the Singapore waterfront at dusk.",
        position: "center 58%",
      },
    },
    {
      id: "thailand",
      kind: "destination",
      title: "Thailand",
      days: 5,
      description: "Temples, islands and night markets.",
      surface: "terracotta",
      image: {
        src: "/assets/gpt_campaign_thailand_journey.jpg",
        alt: "Limestone cliffs, turquoise water and boats off the coast of Krabi, Thailand.",
        position: "center 48%",
      },
    },
    {
      id: "one-journey",
      kind: "summary",
      title: "One journey",
      days: 11,
      description: "Return flights, hotels, visas, tours and transfers.",
      surface: "gold",
    },
  ],
  journeyIntroduction: "Two destinations, one considered journey.",
  handledLead: "Two countries. A lot of moving parts.",
  handledDescription: "Flights, visas, hotels, tours and transfers all have to line up. Top Nomads coordinates the journey as one whole, so you can focus on being there.",
  services: [
    { id: "flights", label: "Flights" },
    { id: "visas", label: "Visas" },
    { id: "hotels", label: "Hotels" },
    { id: "tours", label: "Tours" },
    { id: "transfers", label: "Transfers" },
  ],
};

// Inclusions, deadline and refund rule from the founder's Sales Pipeline sheet, Offers tab (read 30 Nov 2026).
const promoServices: Campaign["services"] = [
  { id: "flights", label: "Flights" }, { id: "visas", label: "Visas" },
  { id: "hotels", label: "Hotels" }, { id: "tours", label: "Tours" },
];
const coordination = {
  price: 6_500_000,
  whatsappNumber: "2349124868201",
  inclusionsConfirmed: true,
  balanceDate: "2026-12-31",
  refundNote: "If a visa is refused, everything is refunded except the visa fee and the processing fee.",
  dateNote: "Exact dates and availability confirmed on request.",
  services: promoServices,
  handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, visa processing, accommodation and tours. Your concierge plans the trip with you and confirms the itinerary before you pay.",
};
const destination = (id: string, title: string, days: number, surface: CampaignJourneyCard["surface"], src: string, alt: string): CampaignJourneyCard => ({
  id, kind: "destination", title, days, surface,
  description: `${days === 1 ? "One day" : `${days} days`} in ${title}. Final itinerary confirmed with our team.`,
  image: { src, alt },
});
const summary = (days: number, description: string): CampaignJourneyCard => ({ id: "one-journey", kind: "summary", title: "One journey", days, description, surface: "gold" });

// Month labels are founder-supplied windows, not dated departures or availability claims.
// These stable, year-free URLs do not relabel the historical December campaign.
export const campaigns: readonly Campaign[] = [
  {
    ...coordination,
    slug: "thailand-malaysia-singapore", title: "Thailand, Malaysia & Singapore",
    titleLines: ["Thailand, Malaysia", "& Singapore"], dateLabel: "February 2027 · Group trip", departureMonths: [2],
    countries: ["Thailand", "Malaysia", "Singapore"], region: "Asia", days: 11,
    promise: "11 days. Three destinations.",
    introduction: "Five days in Thailand, one in Malaysia and five in Singapore. One considered journey.",
    hero: { src: "/assets/gpt_campaign_singapore_hero.webp", alt: "Singapore's Marina Bay waterfront at sunset.", width: 1672, height: 941 },
    journeyIntroduction: "Thailand for five days, Malaysia for one, Singapore for five.",
    handledLead: "Three destinations. One plan brought together.",
    journey: [
      destination("thailand", "Thailand", 5, "savanna", "/assets/gpt_campaign_thailand_journey.jpg", "Limestone cliffs and turquoise water off the Thai coast. Destination imagery, not a confirmed itinerary stop."),
      destination("malaysia", "Malaysia", 1, "terracotta", "/assets/gpt_package_01_malaysia_support.webp", "AI-generated destination illustration of Kuala Lumpur, Malaysia. Not trip documentation."),
      destination("singapore", "Singapore", 5, "savanna", "/assets/gpt_campaign_singapore_journey.jpg", "Singapore waterfront at dusk. Destination imagery."),
      summary(11, "Thailand 5 days. Malaysia 1 day. Singapore 5 days."),
    ],
  },
  {
    ...coordination,
    slug: "thailand-cambodia-vietnam", title: "Thailand, Cambodia & Vietnam",
    titleLines: ["Thailand, Cambodia", "& Vietnam"], dateLabel: "February / March 2027 · Group trip", departureMonths: [2, 3],
    countries: ["Thailand", "Cambodia", "Vietnam"], region: "Asia", days: 11,
    promise: "11 days. Three destinations.",
    introduction: "Four days in Thailand, three in Cambodia and four in Vietnam. Travel at a different rhythm.",
    dateNote: "February / March 2027 is a proposed travel window. Exact departures and availability confirmed on request.",
    hero: { src: "/assets/gpt_package_02_vietnam_cover.webp", alt: "AI-generated destination illustration of limestone islands and boats in Vietnam. Not a photograph of a Top Nomads trip.", width: 1672, height: 941, illustrative: true },
    journeyIntroduction: "Thailand for four days, Cambodia for three, Vietnam for four.",
    handledLead: "Three destinations. One plan brought together.",
    journey: [
      destination("thailand", "Thailand", 4, "savanna", "/assets/gpt_campaign_thailand_journey.jpg", "Thailand's limestone coast. Destination imagery, not a confirmed itinerary stop."),
      destination("cambodia", "Cambodia", 3, "terracotta", "/assets/gpt_package_02_cambodia_support.webp", "AI-generated destination illustration of Angkor Wat, Cambodia. Not trip documentation or a confirmed itinerary stop."),
      destination("vietnam", "Vietnam", 4, "savanna", "/assets/gpt_package_02_vietnam_cover.webp", "AI-generated destination illustration of a Vietnamese limestone bay. Not trip documentation."),
      summary(11, "Thailand 4 days. Cambodia 3 days. Vietnam 4 days."),
    ],
  },
  {
    ...coordination,
    slug: "cancun-cabo-san-lucas", title: "Cancún & Cabo San Lucas",
    titleLines: ["Cancún &", "Cabo San Lucas"], dateLabel: "April 2027 · Group trip", departureMonths: [4],
    countries: ["Mexico"], region: "North America", days: 10,
    handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, Mexico visa application support, accommodation and tours. Most Nigerian passports need a Mexican embassy visa. Your concierge plans the trip with you and confirms the itinerary before you pay.",
    promise: "10 days. Two coastlines.",
    introduction: "Five days in Cancún and five in Cabo San Lucas. Two sides of Mexico, one journey.",
    hero: { src: "/assets/gpt_package_03_cabo_cover.webp", alt: "AI-generated destination illustration of Cabo San Lucas's coastal arch and blue water. Not a photograph of a Top Nomads trip.", width: 1672, height: 941, illustrative: true },
    journeyIntroduction: "Cancún for five days, Cabo San Lucas for five.",
    handledLead: "Two destinations. One plan brought together.",
    journey: [
      destination("cancun", "Cancún", 5, "savanna", "/assets/gpt_package_03_cancun_support.webp", "AI-generated destination illustration of Cancún's beach and Caribbean water. Not trip documentation."),
      destination("cabo-san-lucas", "Cabo San Lucas", 5, "terracotta", "/assets/gpt_package_03_cabo_cover.webp", "AI-generated destination illustration of Cabo San Lucas. Not trip documentation."),
      summary(10, "Cancún 5 days. Cabo San Lucas 5 days."),
    ],
  },
];

export const historicalCampaigns: readonly Campaign[] = [singaporeThailand];

export function getCampaign(slug: string): Campaign | undefined {
  return [...campaigns, ...historicalCampaigns].find((campaign) => campaign.slug === slug);
}

export function formatNaira(amount: number): string {
  return `₦${new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function campaignDeposit(campaign: Campaign): number | null {
  return campaign.depositPercent === undefined ? null : (campaign.price * campaign.depositPercent) / 100;
}

export function campaignBalanceLabel(campaign: Campaign): string {
  if (!campaign.balanceDate) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${campaign.balanceDate}T12:00:00Z`));
}

export function campaignBookingMessage(campaign: Campaign, destination?: CampaignJourneyCard): string {
  const identity = campaign.dateLabel ? `${campaign.title} (${campaign.dateLabel})` : campaign.title;
  if (destination) {
    return `Hello, good day. I would like to plan a trip to ${destination.title} only, from your ${identity} package. I do not want the full package. The listed stay of ${destination.days} ${destination.days === 1 ? "day is" : "days is"} a starting point for my request. Please confirm dates, availability and a separate per-person quote.`;
  }
  return `Hello, good day. I would like to plan the ${identity} trip. Please confirm the travel dates, availability and what the full journey includes.`;
}

/** Every enquiry goes through the Plan your trip form first (founder, 30 Nov 2026);
    qualified applicants then continue on WhatsApp with this interest pre-filled. */
export function applyUrl(interest: string): string {
  return `/apply?interest=${encodeURIComponent(interest)}`;
}

export function campaignInterest(campaign: Campaign): string {
  return campaign.dateLabel ? `${campaign.title} (${campaign.dateLabel})` : campaign.title;
}

export function campaignWhatsappUrl(campaign: Campaign): string {
  const text = campaign.archived
    ? `Hello Top Nomads, I saw your earlier ${campaign.title} campaign. Please tell me about current trips and future departures.`
    : campaignBookingMessage(campaign);
  return `https://wa.me/${campaign.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
