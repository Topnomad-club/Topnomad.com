import { buildCampaignPack } from "@/data/gpt_campaignPack";

export type CampaignService = "flights" | "visas" | "hotels" | "tours" | "transfers" | "registration";

export type CampaignJourneyCard = {
  id: string;
  kind: "destination" | "summary";
  title: string;
  days: number | null;
  country?: string;
  description: string;
  surface: "savanna" | "terracotta" | "gold";
  image?: { src: string; alt: string; position?: string; width?: number; height?: number };
};

export type Campaign = {
  slug: string;
  title: string;
  titleLines: string[];
  dateLabel: string;
  promise: string;
  introduction: string;
  days: number | null;
  price: number;
  baseCurrency?: "NGN" | "USD";
  priceFrom?: boolean;
  kind?: "trip" | "visa";
  durationLabel?: string;
  firstPaymentDate?: string;
  paymentNote?: string;
  flyer?: { src: string; width: number; height: number };
  disclaimer?: string;
  addOns?: string[];
  offers?: { title: string; price: number; description: string }[];
  priceBasis?: "per person sharing";
  /** Journey card wording for visa campaigns, which have no destinations or days. */
  cardText?: { heading: string; label: string; place: string; note: string };
  instalmentsAvailable?: boolean;
  depositPercent?: number;
  balanceDate?: string;
  countries?: string[];
  region?: "Africa" | "Asia" | "North America";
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
    src: "/images/gpt_campaign_singapore_hero.webp",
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
        src: "/images/gpt_campaign_singapore_journey.jpg",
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
        src: "/images/gpt_campaign_thailand_journey.jpg",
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
// Owner confirmed transfers are included in all current packages on 22 December 2026.
const promoServices: Campaign["services"] = [
  { id: "flights", label: "Flights" }, { id: "visas", label: "Visas" },
  { id: "hotels", label: "Hotels" }, { id: "tours", label: "Tours" },
  { id: "transfers", label: "Transfers" },
];
/** Founder, 29 Dec 2026: the one refund sentence every campaign page shows. */
export const REFUND_TEXT = "Visa refused by the embassy? We refund your payment minus the visa fee and 10% service charge. Booking terms and your legal rights apply.";

const coordination = {
  price: 5_500_000,
  whatsappNumber: "2349124868201",
  inclusionsConfirmed: true,
  balanceDate: "2026-12-31",
  dateNote: "Exact dates and availability confirmed on request.",
  services: promoServices,
  handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, visa processing, accommodation, tours and transfers. Your concierge plans the trip with you.",
};
const destination = (id: string, title: string, days: number, surface: CampaignJourneyCard["surface"], src: string, alt: string): CampaignJourneyCard => ({
  id, kind: "destination", title, days, surface,
  description: `${days === 1 ? "One day" : `${days} days`} in ${title}. Final itinerary confirmed with our team.`,
  image: { src, alt },
});
const summary = (days: number, description: string): CampaignJourneyCard => ({ id: "one-journey", kind: "summary", title: "One journey", days, description, surface: "gold" });

// Month labels are founder-supplied windows, not dated departures or availability claims.
// These stable, year-free URLs do not relabel the historical December campaign.
const multiDestinationCampaigns: readonly Campaign[] = [
  {
    ...coordination,
    slug: "thailand-malaysia-singapore", title: "Thailand, Malaysia & Singapore",
    titleLines: ["Thailand, Malaysia", "& Singapore"], dateLabel: "February 2027 · Group trip", departureMonths: [2],
    countries: ["Thailand", "Malaysia", "Singapore"], region: "Asia", days: 11,
    promise: "11 days. Three destinations.",
    introduction: "Five days in Thailand, one in Malaysia and five in Singapore. One considered journey.",
    hero: { src: "/images/gpt_campaign_bangkok_stock_cover.webp", alt: "Wat Arun temple in Bangkok at dusk. Destination photograph.", width: 1672, height: 941 },
    journeyIntroduction: "Thailand for five days, Malaysia for one, Singapore for five.",
    handledLead: "Three destinations. One plan brought together.",
    journey: [
      destination("thailand", "Thailand", 5, "savanna", "/images/gpt_campaign_thailand_journey.jpg", "Limestone cliffs and turquoise water off the Thai coast. Destination imagery, not a confirmed itinerary stop."),
      destination("malaysia", "Malaysia", 1, "terracotta", "/images/gpt_package_01_malaysia_support.webp", "AI-generated destination illustration of Kuala Lumpur, Malaysia. Not trip documentation."),
      destination("singapore", "Singapore", 5, "savanna", "/images/gpt_campaign_singapore_journey.jpg", "Singapore waterfront at dusk. Destination imagery."),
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
    hero: { src: "/images/gpt_package_02_vietnam_cover.webp", alt: "Colourful lanterns in Hội An, Vietnam. Destination photograph.", width: 1672, height: 941, illustrative: false },
    journeyIntroduction: "Thailand for four days, Cambodia for three, Vietnam for four.",
    handledLead: "Three destinations. One plan brought together.",
    journey: [
      destination("thailand", "Thailand", 4, "savanna", "/images/gpt_campaign_thailand_journey.jpg", "Thailand's limestone coast. Destination imagery, not a confirmed itinerary stop."),
      destination("cambodia", "Cambodia", 3, "terracotta", "/images/gpt_package_02_cambodia_support.webp", "AI-generated destination illustration of Angkor Wat, Cambodia. Not trip documentation or a confirmed itinerary stop."),
      destination("vietnam", "Vietnam", 4, "savanna", "/images/gpt_package_02_vietnam_cover.webp", "Colourful lanterns in Hội An, Vietnam. Destination photograph, not trip documentation."),
      summary(11, "Thailand 4 days. Cambodia 3 days. Vietnam 4 days."),
    ],
  },
  {
    ...coordination,
    slug: "cancun-cabo-san-lucas", title: "Cancún & Cabo San Lucas",
    titleLines: ["Cancún &", "Cabo San Lucas"], dateLabel: "April 2027 · Group trip", departureMonths: [4],
    countries: ["Mexico"], region: "North America", days: 10,
    services: [{ id: "flights", label: "Flights" }, { id: "visas", label: "Visa support" }, { id: "hotels", label: "Hotels" }, { id: "tours", label: "Tours" }, { id: "transfers", label: "Transfers" }],
    handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, Mexico visa application support, accommodation, tours and transfers. Your concierge plans the trip with you.",
    promise: "10 days. Two coastlines.",
    introduction: "Five days in Cancún and five in Cabo San Lucas. Two sides of Mexico, one journey.",
    hero: { src: "/images/gpt_package_03_cabo_cover.webp", alt: "Cabo San Lucas coastal rock formations and the sea. Destination photograph.", width: 1672, height: 941, illustrative: false },
    journeyIntroduction: "Cancún for five days, Cabo San Lucas for five.",
    handledLead: "Two destinations. One plan brought together.",
    journey: [
      destination("cancun", "Cancún", 5, "savanna", "/images/gpt_package_03_cancun_support.webp", "AI-generated destination illustration of Cancún's beach and Caribbean water. Not trip documentation."),
      destination("cabo-san-lucas", "Cabo San Lucas", 5, "terracotta", "/images/gpt_package_03_cabo_cover.webp", "Cabo San Lucas coastal rock formations and the sea. Destination photograph, not trip documentation."),
      summary(10, "Cancún 5 days. Cabo San Lucas 5 days."),
    ],
  },
];

// The April single-destination offers use the supplied flyer terms.
const featuredWeekOffers = [
  {
    slug: "zanzibar", place: "Zanzibar", country: "Tanzania", promise: "Take the long way to the sea.",
    alt: "Turquoise sea and white sand in Zanzibar.", width: 1800, height: 1200,
  },
  {
    slug: "egypt", place: "Egypt", country: "Egypt", promise: "See the pyramids up close.",
    alt: "The Great Pyramid and surrounding stone ruins at Giza, Egypt.", width: 1800, height: 1200,
  },
  {
    slug: "morocco", place: "Morocco", country: "Morocco", promise: "Follow the scent of spice.",
    alt: "A Moroccan courtyard with arches and a central fountain.", width: 1440, height: 1064,
  },
] as const;

const originalFeaturedCampaigns: readonly Campaign[] = featuredWeekOffers.map(({ slug, place, country, promise, alt, width, height }) => {
  const image = { src: `/images/gpt_campaign_${slug}_cover.webp`, alt };
  return {
    slug,
    title: `A week in ${place}`,
    titleLines: [`A week in ${place}`],
    dateLabel: "April 2027",
    dateNote: "Exact travel dates and availability confirmed on request.",
    days: 7,
    price: 3_000_000,
    priceBasis: "per person sharing",
    instalmentsAvailable: true,
    departureMonths: [4],
    countries: [country],
    region: "Africa",
    promise,
    introduction: `Seven days in ${place}, with the travel essentials and itinerary arranged.`,
    whatsappNumber: "2349124868201",
    hero: { ...image, width, height },
    journey: [{
      id: slug, kind: "destination", title: place, days: 7, surface: "savanna", image,
      description: "Ask our team for the full itinerary and exact travel dates.",
    }],
    journeyIntroduction: `Seven days in ${place}.`,
    inclusionsConfirmed: true,
    handledLead: "Your travel essentials are included.",
    handledDescription: "The package includes return flights, hotel accommodation, visa processing, a full itinerary and transfers.",
    services: [
      { id: "flights", label: "Return flights" },
      { id: "hotels", label: "Hotel accommodation" },
      { id: "visas", label: "Visa processing" },
      { id: "tours", label: "Full itinerary" },
      { id: "transfers", label: "Transfers" },
    ],
  };
});

export const campaigns: readonly Campaign[] = buildCampaignPack([...originalFeaturedCampaigns, ...multiDestinationCampaigns]);
export const featuredCampaigns: readonly Campaign[] = campaigns.filter(item => ["zanzibar", "egypt", "morocco"].includes(item.slug));

export const historicalCampaigns: readonly Campaign[] = [singaporeThailand];

export function getCampaign(slug: string): Campaign | undefined {
  const canonical = slug === "cancun-cabo-san-lucas" ? "cancun-cabo" : slug;
  return [...campaigns, ...historicalCampaigns].find((campaign) => campaign.slug === canonical);
}

export function campaignDuration(campaign: Campaign): string {
  return campaign.durationLabel ?? (campaign.days ? `${campaign.days} days` : "Duration confirmed with the team");
}

export function destinationDuration(card: CampaignJourneyCard): string {
  return card.days ? `${card.days} ${card.days === 1 ? "day" : "days"}` : "Stay length to be confirmed";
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
    const stay = destination.days ? `The listed stay of ${destination.days} ${destination.days === 1 ? "day is" : "days is"} a starting point for my request. ` : "";
    return `Hello, good day. I would like to plan a trip to ${destination.title} only, from your ${identity} package. I do not want the full package. ${stay}Please confirm dates, availability and a separate per-person quote.`;
  }
  return `Hello, good day. I would like to plan the ${identity} trip. Please confirm the travel dates, availability and what the full journey includes.`;
}

/** Every enquiry goes through the Plan your trip form first (founder, 30 Nov 2026);
    qualified applicants then continue on WhatsApp with this interest pre-filled. */
export function applyUrl(interest: string, campaign?: Campaign): string {
  const params = new URLSearchParams({ interest });
  if (campaign?.kind === "visa") { params.set("type", "visa"); params.set("campaign", campaign.slug); (campaign.countries ?? []).forEach(country => params.append("dest", country)); }
  else if (campaign) { params.set("type", "campaign"); params.set("campaign", campaign.slug); }
  return `/plan?${params}`;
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

/** Preserve full versus destination-only intent before the visitor reaches WhatsApp. */
export function campaignFormContext(campaign: Campaign, selection?: string | null) {
  const only = Boolean(selection && selection !== "full-journey" && campaign.journey.some((card) => card.kind === "destination" && card.id === selection));
  const cards = campaign.journey.filter((card) => card.kind === "destination" && (!only || card.id === selection));
  const destinations = only ? Array.from(new Set(cards.map((card) => card.country ?? (campaign.countries?.length === 1 ? campaign.countries[0] : card.title)))) : [...(campaign.countries ?? [])];
  return { destinations: destinations.slice(0, 3), interest: `${only ? `${cards[0]?.title ?? "Requested destination"} only, separate quote; ` : "Full journey; "}${campaignInterest(campaign)}` };
}
