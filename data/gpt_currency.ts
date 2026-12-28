/** Display conversion only. Campaign prices retain their authored NGN or USD base. */
export type CurrencyPricing = { currency: string; ngnRate: number | null; usdRate: number | null; updatedAt: string | null };
export type MarketRates = { updatedAt: string; rates: Record<string, number> };
export const RATE_MAX_AGE_MS = 72 * 60 * 60 * 1000;
export const USD_PRICING: CurrencyPricing = { currency: "USD", ngnRate: null, usdRate: 1, updatedAt: null };

// Explicit ISO country mapping, not language or GPS. Unknown countries use USD.
// Bulgaria joined the euro area in January 2026.
const currencyGroups: Record<string, string> = {
  NGN: "NG", USD: "US EC SV PA PR VI GU AS TL", EUR: "AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES AD MC SM VA ME XK AX GF GP MQ RE YT BL MF PM",
  GBP: "GB GG IM JE", CNY: "CN", CAD: "CA", AUD: "AU CX CC KI NR TV", NZD: "NZ CK NU PN TK", CHF: "CH LI",
  JPY: "JP", KRW: "KR", HKD: "HK", MOP: "MO", TWD: "TW", SGD: "SG", MYR: "MY", THB: "TH", VND: "VN", KHR: "KH", IDR: "ID", PHP: "PH",
  INR: "IN", PKR: "PK", BDT: "BD", LKR: "LK", NPR: "NP", BTN: "BT", MVR: "MV", LAK: "LA", MMK: "MM", MNT: "MN",
  AED: "AE", SAR: "SA", QAR: "QA", KWD: "KW", BHD: "BH", OMR: "OM", ILS: "IL", JOD: "JO", LBP: "LB", IQD: "IQ",
  TRY: "TR", NOK: "NO SJ", SEK: "SE", DKK: "DK FO GL", ISK: "IS", PLN: "PL", CZK: "CZ", HUF: "HU", RON: "RO", RSD: "RS", ALL: "AL", BAM: "BA", MKD: "MK", MDL: "MD", UAH: "UA", RUB: "RU", GEL: "GE", AMD: "AM", AZN: "AZ", KZT: "KZ", UZS: "UZ",
  GHS: "GH", KES: "KE", ZAR: "ZA", GMD: "GM", EGP: "EG", MAD: "MA EH", TND: "TN", DZD: "DZ", ETB: "ET", TZS: "TZ", UGX: "UG", RWF: "RW", BWP: "BW", NAD: "NA", ZMW: "ZM", MUR: "MU", SCR: "SC", AOA: "AO", MZN: "MZ", MWK: "MW", LSL: "LS", SZL: "SZ", CVE: "CV", GNF: "GN", LRD: "LR", SLE: "SL", MRU: "MR", MGA: "MG", CDF: "CD", BIF: "BI", DJF: "DJ", SOS: "SO", STN: "ST", KMF: "KM",
  XOF: "BJ BF CI GW ML NE SN TG", XAF: "CM CF TD CG GQ GA", MXN: "MX", BRL: "BR", ARS: "AR", CLP: "CL", COP: "CO", PEN: "PE", UYU: "UY", BOB: "BO", PYG: "PY", CRC: "CR", GTQ: "GT", HNL: "HN", NIO: "NI", DOP: "DO", JMD: "JM", TTD: "TT", BSD: "BS", BBD: "BB", BZD: "BZ", XCD: "AG DM GD KN LC VC AI MS", FJD: "FJ", PGK: "PG", WST: "WS", TOP: "TO", VUV: "VU", SBD: "SB", XPF: "PF NC WF",
};
const countries = new Map(Object.entries(currencyGroups).flatMap(([currency, codes]) => codes.split(" ").map((country) => [country, currency] as const)));
const supported = new Set(Object.keys(currencyGroups));
export function supportedCurrency(value: string | null): string | null {
  return value && supported.has(value.toUpperCase()) ? value.toUpperCase() : null;
}
export function currencyForCountry(country: string | null): string {
  return countries.get(country?.trim().toUpperCase() ?? "") ?? "USD";
}
export function validateMarketRates(payload: unknown, now = Date.now()): MarketRates {
  const data = payload as { result?: string; base_code?: string; time_last_update_unix?: number; rates?: Record<string, unknown> } | null;
  const updated = Number(data?.time_last_update_unix) * 1000;
  if (data?.result !== "success" || data.base_code !== "USD" || !Number.isFinite(updated)
    || updated > now + 10 * 60 * 1000 || now - updated > RATE_MAX_AGE_MS || !data.rates || data.rates.USD !== 1) {
    throw new Error("Invalid or expired market-rate response");
  }
  const rates: Record<string, number> = {};
  for (const [code, rate] of Object.entries(data.rates)) {
    if (/^[A-Z]{3}$/.test(code) && typeof rate === "number" && Number.isFinite(rate) && rate > 0) rates[code] = rate;
  }
  if (!rates.NGN) throw new Error("Market rates do not include NGN");
  return { updatedAt: new Date(updated).toISOString(), rates };
}
/** Daily CC0 feed, normalized through the same freshness/rate validator. */
export function validateDailyRates(payload: unknown, now = Date.now()): MarketRates {
  const data = payload as { date?: unknown; usd?: unknown } | null;
  if (!data || typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !data.usd || typeof data.usd !== "object" || Array.isArray(data.usd)) throw new Error("Invalid daily rate response");
  const date = Date.parse(`${data.date}T00:00:00Z`);
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0, 10) !== data.date) throw new Error("Invalid rate date");
  const rates = Object.fromEntries(Object.entries(data.usd).map(([code, rate]) => [code.toUpperCase(), rate]));
  return validateMarketRates({ result: "success", base_code: "USD", time_last_update_unix: date / 1000, rates }, now);
}
export function pricingForCurrency(currency: string, market: MarketRates | null): CurrencyPricing {
  let selected = supportedCurrency(currency) ?? "USD";
  if (market && !market.rates[selected]) selected = "USD";
  if (!market) return { currency: selected, ngnRate: selected === "NGN" ? 1 : null, usdRate: selected === "USD" ? 1 : null, updatedAt: null };
  return { currency: selected, ngnRate: market.rates[selected] / market.rates.NGN, usdRate: market.rates[selected], updatedAt: market.updatedAt };
}
export function currencyDigits(currency: string): number {
  void currency;
  return 0;
}
export function formatCurrency(amount: number, currency: string): string {
  if (currency === "NGN") return `₦${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount)}`;
  return new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "symbol", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}
export function convertedAmount(amount: number, base: "NGN" | "USD", pricing: CurrencyPricing): number | null {
  const rate = base === "NGN" ? pricing.ngnRate : pricing.usdRate;
  if (rate === null || !Number.isFinite(amount) || amount < 0) return null;
  const power = 10 ** currencyDigits(pricing.currency);
  const result = Math.round((amount * rate + Number.EPSILON) * power) / power;
  return Number.isFinite(result) ? result : null;
}
export function formatPrice(amount: number, pricing: CurrencyPricing, base: "NGN" | "USD" = "NGN"): string {
  const converted = convertedAmount(amount, base, pricing);
  return converted === null ? "Price on request" : formatCurrency(converted, pricing.currency);
}
/** URLs keep canonical NGN amounts, so existing saved links never change meaning. */
export function displayBudget(value: string, pricing: CurrencyPricing): string {
  if (!value) return "";
  const converted = convertedAmount(Number(value), "NGN", pricing);
  return converted === null ? "" : String(converted);
}
export function baseBudget(value: string, pricing: CurrencyPricing): string {
  if (!value || !pricing.ngnRate || !/^\d{1,12}(?:\.\d{1,6})?$/.test(value)) return "";
  const result = Number(value) / pricing.ngnRate;
  return result <= 999999999999 ? String(Number(result.toFixed(6))) : "";
}
