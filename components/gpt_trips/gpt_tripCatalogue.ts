import type { Campaign as GalleryCampaign } from "@/data/gpt_campaigns";
import { campaigns, type Campaign } from "../gpt_campaign_sales/gpt_salesCampaigns";
import { convertedAmount, type CurrencyPricing } from "@/data/gpt_currency";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";

export const TRIP_REGIONS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"] as const;
export const TRIP_COUNTRIES = Array.from(new Set(campaigns.flatMap((trip) => trip.countries ?? []))).sort();
/** Every country a visitor may pick. One with no promo trip leads to the Plan your trip form (founder, 30 Nov 2026). */
export const ALL_COUNTRIES = Array.from(new Set<string>([...TRIP_COUNTRIES, ...APPLY_COUNTRIES])).sort();
export const TRIP_SORTS = ["recommended", "month", "price-low", "price-high"] as const;
export type TripFilters = { q: string; countries: string[]; regions: string[]; min: string; max: string; sort: typeof TRIP_SORTS[number] };
export const EMPTY_TRIP_FILTERS: TripFilters = { q: "", countries: [], regions: [], min: "", max: "", sort: "recommended" };

/** Short package value statement, derived from the trip's confirmed services. */
export function tripPackageInclusions(trip: Campaign): string {
  if (trip.kind === "visa") return "Visa assistance only. Travel add-ons quoted separately.";
  if (!trip.inclusionsConfirmed) return "";
  const labels = ([['flights', 'Flights'], ['hotels', 'stays'], ['tours', 'tours'], ['transfers', 'transfers'], ['registration', 'WYD registration']] as const)
    .filter(([id]) => trip.services.some(service => service.id === id)).map(([, label]) => label);
  if (labels.length < 2) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} & ${labels.at(-1)}`;
}
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const amount = (value: string) => /^\d{1,12}(?:\.\d{1,6})?$/.test(value) ? value : "";

/** Recognize complete country names, never guess a destination from a partial word. */
export function tripEnquiryCountries(filters: TripFilters): string[] {
  if (filters.countries.length) return filters.countries.slice(0, 3);
  const query = normalize(filters.q).replace(/^(?:(?:a )?trip(?:s)?|travel|holiday(?:s)?|vacation(?:s)?)\s+(?:to\s+|in\s+)?/, "");
  if (!query) return [];
  const exact = ALL_COUNTRIES.find((country) => normalize(country) === query);
  if (exact) return [exact];
  const parts = query.split(/\s*(?:,|&|\band\b)\s*/);
  const countries = parts.map((part) => ALL_COUNTRIES.find((country) => normalize(country) === part));
  return countries.every((country): country is string => Boolean(country)) ? Array.from(new Set(countries)).slice(0, 3) : [];
}

export function parseTripFilters(params: URLSearchParams): TripFilters {
  const unique = (name: string, allowed: readonly string[]) => Array.from(new Set(params.getAll(name))).filter((value) => allowed.includes(value));
  return {
    q: (params.get("q") ?? "").slice(0, 120),
    countries: unique("country", ALL_COUNTRIES), regions: unique("region", TRIP_REGIONS),
    min: amount(params.get("min") ?? ""), max: amount(params.get("max") ?? ""),
    sort: TRIP_SORTS.includes(params.get("sort") as TripFilters["sort"]) ? params.get("sort") as TripFilters["sort"] : "recommended",
  };
}

export function tripFilterParams(filters: TripFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  filters.countries.forEach((country) => params.append("country", country));
  filters.regions.forEach((region) => params.append("region", region));
  if (filters.min) params.set("min", filters.min);
  if (filters.max) params.set("max", filters.max);
  if (filters.sort !== "recommended") params.set("sort", filters.sort);
  return params;
}

export function tripBudgetError(filters: TripFilters): string {
  if ([filters.min, filters.max].some((value) => value && !amount(value))) return "Enter a valid non-negative budget of up to 12 digits.";
  return filters.min && filters.max && Number(filters.min) > Number(filters.max) ? "Minimum budget must not exceed maximum budget." : "";
}

export function filterTrips(filters: TripFilters, inventory: readonly Campaign[] = campaigns, pricing?: CurrencyPricing): Campaign[] {
  if (tripBudgetError(filters)) return [];
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const visiblePrice = (trip: Campaign) => pricing ? convertedAmount(trip.price, trip.baseCurrency ?? "NGN", pricing) : trip.baseCurrency === "USD" ? null : trip.price;
  const results = inventory.filter((trip) => {
    // Compare the same rounded amounts the visitor sees, including exact bounds.
    const visible = (value: number) => pricing ? convertedAmount(value, "NGN", pricing) : value;
    const price = visiblePrice(trip);
    const minimum = filters.min ? visible(Number(filters.min)) : null;
    const maximum = filters.max ? visible(Number(filters.max)) : null;
    const haystack = normalize([trip.title, ...(trip.countries ?? []), trip.region, trip.dateLabel, trip.promise, trip.introduction, trip.handledDescription, ...trip.journey.map((card) => `${card.title} ${card.description}`)].join(" "));
    return words.every((word) => haystack.includes(word))
      && (!filters.countries.length || filters.countries.some((country) => trip.countries?.includes(country)))
      && (!filters.regions.length || filters.regions.some((region) => region === trip.region))
      && (!filters.min || minimum !== null && price !== null && price >= minimum)
      && (!filters.max || maximum !== null && price !== null && price <= maximum);
  });
  const comparePrices = (a: Campaign, b: Campaign) => {
    const left = visiblePrice(a), right = visiblePrice(b);
    return left === null ? right === null ? 0 : 1 : right === null ? -1 : filters.sort === "price-high" ? right - left : left - right;
  };
  return results.sort((a, b) => filters.sort === "price-low" || filters.sort === "price-high" ? comparePrices(a, b)
      : filters.sort === "month" ? (a.departureMonths?.[0] ?? 13) - (b.departureMonths?.[0] ?? 13) : 0);
}

export function galleryForTrip(trip: Campaign): GalleryCampaign {
  const seen = new Set<string>();
  const gallery = trip.journey.flatMap((card) => {
    if (!card.image || seen.has(card.image.src)) return [];
    seen.add(card.image.src);
    return [{ id: `${trip.slug}-${card.id}`, src: card.image.src, title: card.title, alt: card.image.alt,
      aspectRatio: card.image.width && card.image.height ? card.image.width / card.image.height : card.image.src === trip.hero.src ? trip.hero.width / trip.hero.height
        : card.image.src.includes("singapore_journey") ? 346 / 578 : card.image.src.includes("thailand_journey") ? 335 / 597 : 1672 / 941,
      illustrative: card.image.alt.startsWith("AI-generated"),
    }];
  });
  if (!gallery.length) gallery.push({ id: `${trip.slug}-cover`, src: trip.hero.src, title: trip.title, alt: trip.hero.alt, aspectRatio: trip.hero.width / trip.hero.height, illustrative: Boolean(trip.hero.illustrative) });
  return {
    slug: trip.slug, title: trip.title, titleLines: trip.titleLines, statement: trip.promise,
    summary: trip.introduction, dateLabel: trip.dateLabel, coverImage: trip.hero.src,
    coverSrcSet: "", coverAlt: trip.hero.alt, coverPosition: "center", gallery,
    detailsHref: `/campaigns/${trip.slug}`,
  };
}

export const TRIP_GALLERIES = campaigns.map(galleryForTrip);
