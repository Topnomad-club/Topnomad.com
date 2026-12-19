import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { currencyForCountry, pricingForCurrency, RATE_MAX_AGE_MS, validateDailyRates, type MarketRates } from "./gpt_currency";

// CC0 daily rates, with the provider's independent fallback. No visible credits required.
const RATE_URLS = ["https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json", "https://latest.currency-api.pages.dev/v1/currencies/usd.json"];
let lastGood: MarketRates | null = null;
let warned = false;

// Global rate cache only. Never cache a country or personalized HTML here.
export const getMarketRates = cache(async (): Promise<MarketRates | null> => {
  for (const url of RATE_URLS) try {
    const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2000) });
    if (!response.ok) throw new Error(`Rate service returned ${response.status}`);
    lastGood = validateDailyRates(await response.json());
    warned = false;
    return lastGood;
  } catch {
    // Try the independent mirror before using a bounded, validated snapshot.
  }
  if (!warned) console.warn("[gpt_currency] Market-rate service unavailable; using a recent valid snapshot or requesting a quote.");
  warned = true;
  return lastGood && Date.now() - Date.parse(lastGood.updatedAt) <= RATE_MAX_AGE_MS ? lastGood : null;
});
export const getCurrencyPricing = cache(async () => {
  const request = await headers();
  const header = process.env.VERCEL === "1" ? "x-vercel-ip-country" : process.env.GPT_TRUSTED_COUNTRY_HEADER;
  const currency = currencyForCountry(header ? request.get(header) : null);
  const market = await getMarketRates();
  // USD/NGN snapshot from the same daily feed, 19 December 2026.
  return pricingForCurrency(currency, market ?? { rates: { USD: 1, NGN: 1392.86101756 }, updatedAt: "2026-12-19T00:00:00Z" });
});
