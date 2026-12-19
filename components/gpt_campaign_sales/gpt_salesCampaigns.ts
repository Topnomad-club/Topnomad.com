export type CampaignService = "flights" | "visas" | "hotels" | "tours" | "transfers";

export type CampaignJourneyCard = {
  id: string;
  kind: "destination" | "summary";
  title: string;
  days: number;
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
  days: number;
  price: number;
  priceBasis?: "per person sharing";
  instalmentsAvailable?: boolean;
  depositPercent?: number;
  balanceDate?: string;
  refundNote?: string;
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
const promoServices: Campaign["services"] = [
  { id: "flights", label: "Flights" }, { id: "visas", label: "Visas" },
  { id: "hotels", label: "Hotels" }, { id: "tours", label: "Tours" },
];
const coordination = {
  price: 6_500_000,
  priceBasis: "per person sharing" as const,
  whatsappNumber: "2349124868201",
  inclusionsConfirmed: true,
  balanceDate: "2026-12-31",
  refundNote: "If a visa is refused, everything is refunded except the visa fee and the processing fee.",
  dateNote: "Exact dates and availability confirmed on request.",
  services: promoServices,
  handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, visa processing, accommodation and tours. Your concierge plans the trip with you.",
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
    promise: "The skyline, not the spreadsheet.",
    introduction: "Five days in Thailand, one in Malaysia and five in Singapore. One considered journey.",
    hero: { src: "/images/gpt_campaign_tms_skyline_art.webp", alt: "Illustrative campaign artwork: a model city skyline with one orange tower.", width: 1600, height: 900, illustrative: true },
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
    promise: "Three stamps. One plan.",
    introduction: "Four days in Thailand, three in Cambodia and four in Vietnam. Travel at a different rhythm.",
    dateNote: "February / March 2027 is a proposed travel window. Exact departures and availability confirmed on request.",
    hero: { src: "/images/gpt_campaign_tcv_stamps_art.webp", alt: "Illustrative campaign artwork: three orange stepping stones across still water.", width: 1600, height: 900, illustrative: true },
    journeyIntroduction: "Thailand for four days, Cambodia for three, Vietnam for four.",
    handledLead: "Three destinations. One plan brought together.",
    journey: [
      destination("thailand", "Thailand", 4, "savanna", "/images/gpt_campaign_thailand_journey.jpg", "Thailand's limestone coast. Destination imagery, not a confirmed itinerary stop."),
      destination("cambodia", "Cambodia", 3, "terracotta", "/images/gpt_package_02_cambodia_support.webp", "AI-generated destination illustration of Angkor Wat, Cambodia. Not trip documentation or a confirmed itinerary stop."),
      destination("vietnam", "Vietnam", 4, "savanna", "/images/gpt_package_02_vietnam_cover.webp", "AI-generated destination illustration of a Vietnamese limestone bay. Not trip documentation."),
      summary(11, "Thailand 4 days. Cambodia 3 days. Vietnam 4 days."),
    ],
  },
  {
    ...coordination,
    slug: "cancun-cabo-san-lucas", title: "Cancún & Cabo San Lucas",
    titleLines: ["Cancún &", "Cabo San Lucas"], dateLabel: "April 2027 · Group trip", departureMonths: [4],
    countries: ["Mexico"], region: "North America", days: 10,
    services: [{ id: "flights", label: "Flights" }, { id: "visas", label: "Visa support" }, { id: "hotels", label: "Hotels" }, { id: "tours", label: "Tours" }],
    handledDescription: "The all-in price covers round-trip flights from Lagos or Abuja, Mexico visa application support, accommodation and tours. Your concierge plans the trip with you.",
    promise: "Two coastlines. One suitcase.",
    introduction: "Five days in Cancún and five in Cabo San Lucas. Two sides of Mexico, one journey.",
    hero: { src: "/images/gpt_campaign_cancun_cabo_art.webp", alt: "Illustrative campaign artwork: an open suitcase holding a beach and a rock arch.", width: 1600, height: 900, illustrative: true },
    journeyIntroduction: "Cancún for five days, Cabo San Lucas for five.",
    handledLead: "Two destinations. One plan brought together.",
    journey: [
      destination("cancun", "Cancún", 5, "savanna", "/images/gpt_package_03_cancun_support.webp", "AI-generated destination illustration of Cancún's beach and Caribbean water. Not trip documentation."),
      destination("cabo-san-lucas", "Cabo San Lucas", 5, "terracotta", "/images/gpt_package_03_cabo_cover.webp", "AI-generated destination illustration of Cabo San Lucas. Not trip documentation."),
      summary(10, "Cancún 5 days. Cabo San Lucas 5 days."),
    ],
  },
];

// The April single-destination offers use the supplied flyer terms.
const featuredWeekOffers = [
  {
    slug: "zanzibar", place: "Zanzibar", country: "Tanzania", promise: "Barefoot. Phone on silent.",
    alt: "A dhow sails past the tidal flats at Jambiani, Zanzibar.", width: 1800, height: 1200,
    art: "an orange phone half buried in beach sand.",
  },
  {
    slug: "egypt", place: "Egypt", country: "Egypt", promise: "The pyramids. Not through a screen.",
    alt: "Three pyramids rise above the desert at Giza, Egypt.", width: 1800, height: 1200,
    art: "vintage suitcases stacked into a pyramid.",
  },
  {
    slug: "morocco", place: "Morocco", country: "Morocco", promise: "Follow the scent of spice.",
    alt: "Visitors in the ornate courtyard of Bahia Palace in Marrakesh, Morocco.", width: 1440, height: 1064,
    art: "an open leather suitcase spilling red spice.",
  },
] as const;

export const featuredCampaigns: readonly Campaign[] = featuredWeekOffers.map(({ slug, place, country, promise, alt, art, width, height }) => {
  const image = { src: `/images/gpt_campaign_${slug}_cover.webp`, alt, width, height };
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
    hero: { src: `/images/gpt_campaign_${slug}_art.webp`, alt: `Illustrative campaign artwork: ${art}`, width: 1600, height: 900, illustrative: true },
    journey: [{
      id: slug, kind: "destination", title: place, days: 7, surface: "savanna", image,
      description: "Ask our team for the full itinerary and exact travel dates.",
    }],
    journeyIntroduction: `Seven days in ${place}.`,
    inclusionsConfirmed: true,
    handledLead: "Your travel essentials are included.",
    handledDescription: "The package includes return flights, hotel accommodation, visa processing and a full itinerary.",
    services: [
      { id: "flights", label: "Return flights" },
      { id: "hotels", label: "Hotel accommodation" },
      { id: "visas", label: "Visa processing" },
      { id: "tours", label: "Full itinerary" },
    ],
  };
});

// Valentine's offers from the founder's flyers (19 Dec 2026): price, month, length and inclusions only.
// The flyers give no city split, deadline or deposit, so none is shown.
const valentineServices: Campaign["services"] = [
  { id: "hotels", label: "4-star hotel minimum" }, { id: "flights", label: "Round-trip flights" },
  { id: "visas", label: "Visa processing" }, { id: "tours", label: "Tours" },
];
const valentine = {
  dateLabel: "February 2027 · Valentine's",
  dateNote: "Exact travel dates and availability confirmed on request.",
  departureMonths: [2],
  days: 7,
  priceBasis: "per person sharing" as const,
  region: "Asia" as const,
  whatsappNumber: "2349124868201",
  inclusionsConfirmed: true,
  services: valentineServices,
  handledLead: "Your travel essentials are included.",
  handledDescription: "The package includes round-trip flights, visa processing, a hotel of at least four stars and tours. Your concierge plans the trip with you.",
};
const valentineCampaigns: readonly Campaign[] = [
  {
    ...valentine,
    slug: "singapore-for-two", title: "Singapore, for two", titleLines: ["Singapore,", "for two"],
    price: 3_999_000, countries: ["Singapore"],
    promise: "Meet me by the bay.",
    introduction: "Seven days in Singapore for Valentine's, with the travel essentials and itinerary arranged.",
    hero: { src: "/images/gpt_campaign_singapore_for_two_art.webp", alt: "Illustrative campaign artwork: a cream suitcase locked with an orange heart-shaped padlock.", width: 1600, height: 900, illustrative: true },
    journeyIntroduction: "Seven days in Singapore.",
    journey: [{
      id: "singapore", kind: "destination", title: "Singapore", days: 7, surface: "savanna",
      description: "Ask our team for the full itinerary and exact travel dates.",
      image: { src: "/images/gpt_campaign_singapore_journey.jpg", alt: "Marina Bay Sands and the Singapore waterfront at dusk.", position: "center 58%" },
    }],
  },
  {
    ...valentine,
    slug: "dubai-qatar-valentine", title: "Dubai & Qatar", titleLines: ["Dubai &", "Qatar"],
    price: 6_110_000, countries: ["United Arab Emirates", "Qatar"],
    promise: "Two cities. One love story.",
    introduction: "Seven days across Dubai and Qatar for Valentine's. Two cities, one journey.",
    hero: { src: "/images/gpt_campaign_dubai_qatar_art.webp", alt: "Illustrative campaign artwork: two boarding passes folded into a heart.", width: 1600, height: 900, illustrative: true },
    journeyIntroduction: "Dubai and Qatar in seven days. The split between the two cities is confirmed with our team.",
    journey: [{
      id: "dubai-qatar", kind: "destination", title: "Dubai & Qatar", days: 7, surface: "terracotta",
      description: "Ask our team how the seven days are shared between the two cities.",
      image: { src: "/images/gpt_campaign_dubai_qatar_art.webp", width: 1600, height: 900, alt: "Illustrative campaign artwork: two boarding passes folded into a heart." },
    }],
  },
];

export const campaigns: readonly Campaign[] = [...valentineCampaigns, ...featuredCampaigns, ...multiDestinationCampaigns];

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
export function applyUrl(interest: string, campaign?: Campaign): string {
  const params = new URLSearchParams({ interest });
  if (campaign) { params.set("type", "campaign"); params.set("campaign", campaign.slug); }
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

/** A single-destination campaign (even one spanning two countries, like Dubai & Qatar) is always the full journey. */
export function hasDestinationChoice(campaign: Campaign): boolean {
  return campaign.journey.filter((card) => card.kind === "destination").length > 1;
}

/** Preserve full versus destination-only intent before the visitor reaches WhatsApp. */
export function campaignFormContext(campaign: Campaign, selection?: string | null) {
  const only = hasDestinationChoice(campaign) && Boolean(selection && selection !== "full-journey" && campaign.journey.some((card) => card.kind === "destination" && card.id === selection));
  const cards = campaign.journey.filter((card) => card.kind === "destination" && (!only || card.id === selection));
  const destinations = only ? Array.from(new Set(cards.map((card) => campaign.countries?.length === 1 ? campaign.countries[0] : card.title))) : [...(campaign.countries ?? [])];
  return { destinations: destinations.slice(0, 3), interest: `${only ? `${cards[0]?.title ?? "Requested destination"} only, separate quote; ` : "Full journey; "}${campaignInterest(campaign)}` };
}
