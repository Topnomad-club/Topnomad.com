import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { currencyForCountry, pricingForCurrency, RATE_MAX_AGE_MS, validateMarketRates, type MarketRates } from "./gpt_currency";

const RATE_URL = "https://open.er-api.com/v6/latest/USD";
let lastGood: MarketRates | null = null;
let warned = false;

// Global rate cache only. Never cache a country or personalized HTML here.
export const getMarketRates = cache(async (): Promise<MarketRates | null> => {
  try {
    const response = await fetch(RATE_URL, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) });
    if (!response.ok) throw new Error(`Rate service returned ${response.status}`);
    lastGood = validateMarketRates(await response.json());
    warned = false;
    return lastGood;
  } catch {
    if (!warned) console.warn("[gpt_currency] Market-rate service unavailable; using a recent valid snapshot or requesting a quote.");
    warned = true;
    return lastGood && Date.now() - Date.parse(lastGood.updatedAt) <= RATE_MAX_AGE_MS ? lastGood : null;
  }
});
export const getCurrencyPricing = cache(async () => {
  const request = await headers();
  // Trust Vercel's sanitized edge header, or an explicitly configured proxy.
  const header = process.env.VERCEL === "1" ? "x-vercel-ip-country" : process.env.GPT_TRUSTED_COUNTRY_HEADER;
  const currency = currencyForCountry(header ? request.get(header) : null);
  return pricingForCurrency(currency, await getMarketRates());
});
