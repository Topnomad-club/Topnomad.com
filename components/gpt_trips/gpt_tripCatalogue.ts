import { campaigns, type Campaign } from "@/lib/gpt_campaigns";
import { convertedAmount, type CurrencyPricing } from "@/lib/gpt_currency";
import { APPLY_COUNTRIES } from "@/lib/content";

export const TRIP_REGIONS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"] as const;
export const TRIP_COUNTRIES = Array.from(new Set(campaigns.flatMap((trip) => trip.countries ?? []))).sort();
/** Every country a visitor may pick. One with no promo trip leads to the Plan your trip form (founder, 30 Nov 2026). */
export const ALL_COUNTRIES = Array.from(new Set<string>([...TRIP_COUNTRIES, ...APPLY_COUNTRIES])).sort();
export const TRIP_SORTS = ["recommended", "month", "price-low", "price-high"] as const;
export type TripFilters = { q: string; countries: string[]; regions: string[]; min: string; max: string; sort: typeof TRIP_SORTS[number] };
export const EMPTY_TRIP_FILTERS: TripFilters = { q: "", countries: [], regions: [], min: "", max: "", sort: "recommended" };
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const amount = (value: string) => /^\d{1,12}(?:\.\d{1,6})?$/.test(value) ? value : "";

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
  return filters.min && filters.max && Number(filters.min) > Number(filters.max) ? "Minimum budget must not exceed maximum budget." : "";
}

export function filterTrips(filters: TripFilters, inventory: readonly Campaign[] = campaigns, pricing?: CurrencyPricing): Campaign[] {
  if (tripBudgetError(filters)) return [];
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const results = inventory.filter((trip) => {
    // Compare the same rounded amounts the visitor sees, including exact bounds.
    const visible = (value: number) => pricing ? convertedAmount(value, "NGN", pricing) : value;
    const price = visible(trip.price);
    const minimum = filters.min ? visible(Number(filters.min)) : null;
    const maximum = filters.max ? visible(Number(filters.max)) : null;
    const haystack = normalize([trip.title, ...(trip.countries ?? []), trip.region, trip.dateLabel, trip.promise, trip.introduction, trip.handledDescription, ...trip.journey.map((card) => `${card.title} ${card.description}`)].join(" "));
    return words.every((word) => haystack.includes(word))
      && (!filters.countries.length || filters.countries.some((country) => trip.countries?.includes(country)))
      && (!filters.regions.length || filters.regions.some((region) => region === trip.region))
      && (minimum === null || price === null || price >= minimum)
      && (maximum === null || price === null || price <= maximum);
  });
  return results.sort((a, b) => filters.sort === "price-low" ? a.price - b.price
    : filters.sort === "price-high" ? b.price - a.price
      : filters.sort === "month" ? (a.departureMonths?.[0] ?? 13) - (b.departureMonths?.[0] ?? 13) : 0);
}
