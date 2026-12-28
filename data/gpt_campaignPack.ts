import type { Campaign, CampaignJourneyCard } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";

// Source: owner-supplied developer pack prepared 27 December 2026.
// Keep the QR slugs, source currencies and unspecified durations intact.
const folder = "/images/gpt_campaign_flyers/";
const whatsappNumber = "2349124868201";
const ordinaryServices: Campaign["services"] = [
  { id: "flights", label: "Return flights" }, { id: "hotels", label: "Minimum 4-star hotel" },
  { id: "visas", label: "Visa application support" }, { id: "tours", label: "Tours and itinerary" },
];
function flyer(slug: string, large = false) {
  return { src: `${folder}gpt_${slug}_flyer.webp`, width: large ? 1080 : 1024, height: large ? 1350 : 1280 };
}
function cover(slug: string, alt: string, width: number, height: number) {
  return { src: `${folder}gpt_${slug}_cover.webp`, alt, width, height, illustrative: true };
}
function stop(id: string, title: string, country: string, description: string, image: Campaign["hero"], days: number | null = null): CampaignJourneyCard {
  return { id, kind: "destination", title, country, days, description, image, surface: "savanna" };
}
const common = { whatsappNumber, dateNote: "Exact travel dates and availability are confirmed by our team." };
const dubaiCover = cover("valentines-dubai-qatar", "Supplied Valentine campaign artwork of two tickets forming a heart.", 770, 640);
const singaporeCover = cover("valentines-singapore", "Supplied Valentine campaign artwork of a suitcase with a heart-shaped lock.", 750, 640);
const seoulCover = cover("wyd-seoul-2027", "Supplied World Youth Day campaign artwork of a rosary, open book and hibiscus.", 1080, 705);
const thaiCover = cover("seoul-thailand-retreat", "Supplied Seoul and Thailand retreat artwork of a lotus and flowers.", 1080, 680);
const qatarCover = cover("seoul-qatar-retreat", "Supplied Seoul and Qatar retreat artwork of a traditional coffee pot and dates.", 1000, 700);
const combinedCover = cover("seoul-thailand-qatar-retreat", "Supplied Seoul, Thailand and Qatar retreat artwork of a lotus, flower and coffee pot.", 1080, 680);

const additions: Campaign[] = [
  {
    ...common, slug: "valentines-dubai-qatar", title: "Valentine’s in Dubai & Qatar", titleLines: ["Dubai & Qatar", "for Valentine’s"],
    dateLabel: "February 2027", departureMonths: [2], days: 7, price: 6_110_000, priceBasis: "per person sharing", region: "Asia",
    countries: ["United Arab Emirates", "Qatar"], promise: "Two cities. One love story.",
    introduction: "Seven days across Dubai and Qatar, with your travel essentials arranged for two.",
    journeyIntroduction: "Two cities, one Valentine journey. The team confirms the nights in each destination.",
    journey: [stop("dubai", "Dubai", "United Arab Emirates", "Begin your Valentine journey in Dubai. The city itinerary and stay length are confirmed with the team.", dubaiCover), stop("qatar", "Qatar", "Qatar", "Continue to Qatar as part of the seven-day journey. The team confirms the city-to-city arrangements.", dubaiCover)],
    hero: dubaiCover, flyer: flyer("valentines-dubai-qatar"), services: ordinaryServices, inclusionsConfirmed: true,
    handledLead: "A full trip, planned around you.", handledDescription: "The advertised package includes round-trip flights, a minimum 4-star hotel, visa processing and tours. Confirm the detailed itinerary and payment terms before booking.",
  },
  {
    ...common, slug: "valentines-singapore", title: "Valentine’s in Singapore", titleLines: ["Singapore,", "for two"],
    dateLabel: "February 2027", departureMonths: [2], days: 7, price: 3_999_000, priceBasis: "per person sharing", region: "Asia",
    countries: ["Singapore"], promise: "Meet me by the bay.", introduction: "A seven-day Singapore Valentine journey, with the travel essentials and tours arranged.",
    journeyIntroduction: "Seven days in Singapore. Confirm your exact travel dates and itinerary with our team.",
    journey: [stop("singapore", "Singapore", "Singapore", "A Valentine journey in Singapore, with a minimum 4-star hotel and tours included.", singaporeCover, 7)],
    hero: singaporeCover, flyer: flyer("valentines-singapore"), services: ordinaryServices, inclusionsConfirmed: true,
    handledLead: "Time for two. The details, handled.", handledDescription: "The advertised package includes round-trip flights, a minimum 4-star hotel, visa processing and tours. Confirm the detailed itinerary and payment terms before booking.",
  },
  {
    ...common, slug: "canton-fair-2027", kind: "visa", title: "Canton Fair 2027 visa assistance", titleLines: ["The Canton Fair", "is calling"],
    dateLabel: "15 April to 5 May 2027", departureMonths: [4, 5], dateNote: "Expected 2027 fair dates. We confirm the official calendar when you book.",
    days: null, durationLabel: "Three fair phases", price: 300_000, priceFrom: true, region: "Asia", countries: ["China"],
    promise: "Will you pick up?", introduction: "Visa assistance for Canton Fair buyers in Guangzhou. The advertised fees cover visa support, not a complete travel package.",
    hero: cover("canton-fair-2027", "Supplied Canton Fair campaign artwork of a red telephone.", 810, 490), flyer: flyer("canton-fair-2027"),
    journeyIntroduction: "Choose the phase relevant to your business. Dates are subject to confirmation of the official fair calendar.",
    journey: [
      { id: "phase-1", kind: "summary", title: "Phase 1", days: null, description: "15 to 19 April 2027. Electronics, machinery and lighting.", surface: "savanna" },
      { id: "phase-2", kind: "summary", title: "Phase 2", days: null, description: "23 to 27 April 2027. Home, gifts and building.", surface: "terracotta" },
      { id: "phase-3", kind: "summary", title: "Phase 3", days: null, description: "1 to 5 May 2027. Fashion, textiles and food.", surface: "gold" },
    ],
    offers: [
      { title: "Normal visa support", price: 300_000, description: "Approximately six weeks. Embassy fees are extra." },
      { title: "Express visa support", price: 600_000, description: "Approximately three weeks. Embassy fees are extra." },
    ],
    services: [{ id: "visas", label: "Visa assistance" }], inclusionsConfirmed: true,
    handledLead: "Buyer registration and visa support, coordinated.", handledDescription: "We handle buyer registration and invitation letters, documents, submission and tracking. Rush support adds 50%. Embassy fees are extra. Processing times are estimates, not guarantees.",
    paymentNote: "For Phase 1, start by the end of February 2027. Visa processing can take about six weeks.",
    addOns: ["Flights, hotel accommodation, airport pickup and a guide can be arranged separately."],
  },
  {
    ...common, slug: "wyd-seoul-2027", title: "World Youth Day, Seoul", titleLines: ["World Youth Day", "Seoul"],
    dateLabel: "1 to 9 August 2027 · Group trip", departureMonths: [8], days: 9, price: 3500, baseCurrency: "USD", region: "Asia", countries: ["South Korea"],
    promise: "You pray. We’ll handle the visa.", introduction: "A Seoul group journey for World Youth Day, with flights, visa support, WYD registration and a 4-star hotel.",
    hero: seoulCover, flyer: flyer("wyd-seoul-2027", true),
    journeyIntroduction: "Travel to Seoul from 1 to 9 August 2027. Confirm your full programme with our team.",
    journey: [stop("seoul", "Seoul", "South Korea", "A group journey with WYD registration and a 4-star hotel. Exact activities are confirmed with the team.", seoulCover, 9)],
    services: [{ id: "flights", label: "Flights" }, { id: "visas", label: "Visa support" }, { id: "hotels", label: "4-star hotel" }, { id: "registration", label: "WYD registration" }], inclusionsConfirmed: true,
    handledLead: "The essentials for your Seoul journey.", handledDescription: "The advertised package includes flights, visa support, WYD registration and a 4-star hotel. Ask for the full programme and booking terms before proceeding.",
    instalmentsAvailable: true, paymentNote: "US$3,500 per person, payable in instalments until April 2027.",
    disclaimer: "This is an independent Top Nomads offer, not an official World Youth Day package. Top Nomads is independent of the WYD organisers.",
  },
  ...[
    { slug: "seoul-thailand-retreat", title: "Seoul, then Thailand", lines: ["Seoul,", "then Thailand"], price: 4500, countries: ["South Korea", "Thailand"], image: thaiCover, promise: "Pray in Seoul. Rest in Thailand." },
    { slug: "seoul-qatar-retreat", title: "Seoul, then Qatar", lines: ["Seoul,", "then Qatar"], price: 4500, countries: ["South Korea", "Qatar"], image: qatarCover, promise: "Pray in Seoul. Breathe in Doha." },
    { slug: "seoul-thailand-qatar-retreat", title: "Seoul, Thailand, then Qatar", lines: ["Seoul, Thailand,", "then Qatar"], price: 4900, countries: ["South Korea", "Thailand", "Qatar"], image: combinedCover, promise: "Come back renewed, not just returned." },
  ].map(item => ({
    ...common, slug: item.slug, title: item.title, titleLines: item.lines, dateLabel: "August 2027, after World Youth Day", departureMonths: [8],
    days: null, durationLabel: "Retreat duration to be confirmed", price: item.price, baseCurrency: "USD" as const, region: "Asia" as const, countries: item.countries,
    promise: item.promise, introduction: "Prayer, culture and rest at your own pace, after World Youth Day in Seoul.",
    hero: item.image, flyer: flyer(item.slug, true), services: [], inclusionsConfirmed: false,
    journeyIntroduction: "The route follows World Youth Day. Exact travel dates, duration and detailed arrangements are confirmed with the team.",
    journey: item.countries.map((country, index) => stop(index === 0 ? "seoul" : country.toLowerCase(), index === 0 ? "Seoul" : country, country, "Stay length and activities are confirmed with the team before booking.", item.image)),
    handledLead: "A retreat at your own pace.", handledDescription: "Tell us how you want to spend your time in prayer, culture and rest. The team confirms the exact dates, duration, inclusions and payment terms before booking.",
    disclaimer: "Top Nomads is independent of the World Youth Day organisers. This is not an official WYD package.",
  })),
];

export function buildCampaignPack(existing: readonly Campaign[]): Campaign[] {
  const updated = existing.map(item => {
    if (["zanzibar", "egypt", "morocco"].includes(item.slug)) {
      const height = item.slug === "morocco" ? 450 : item.slug === "egypt" ? 420 : 430;
      return { ...item, priceFrom: true, hero: cover(item.slug, `Supplied ${item.title} campaign portrait. Illustrative campaign imagery.`, 1024, height), flyer: flyer(item.slug), instalmentsAvailable: true,
        journey: item.journey.map(card => card.image ? { ...card, image: { ...card.image, width: item.hero.width, height: item.hero.height } } : card),
        paymentNote: "Pay in two instalments. Deposits are open. Payment deadline: February 2027.",
        handledDescription: "The package includes return international flights, minimum 4-star hotel accommodation, visa concierge and personalised application support, a fully curated travel itinerary and transfers.",
        services: item.services.map(service => service.id === "hotels" ? { ...service, label: "Minimum 4-star hotel" } : service.id === "visas" ? { ...service, label: "Visa application support" } : service),
        addOns: ["Content curation is available as an optional add-on."],
      };
    }
    const mexico = item.slug === "cancun-cabo-san-lucas";
    const slug = mexico ? "cancun-cabo" : item.slug;
    return { ...item, slug, flyer: flyer(slug), priceBasis: "per person sharing" as const, instalmentsAvailable: true,
      firstPaymentDate: mexico ? "2027-01-31" : "2026-12-31", balanceDate: mexico ? "2027-02-28" : undefined,
      paymentNote: mexico ? "Pay in full or in two instalments. The first instalment secures your place." : "Pay in full or in two instalments. The first instalment secures your place.",
      services: item.services.map(service => service.id === "hotels" ? { ...service, label: "Minimum 4-star hotel" } : service),
    };
  });
  return [...updated, ...additions];
}
