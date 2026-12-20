"use client";

import { createContext, useContext, type ReactNode } from "react";
import { formatPrice, USD_PRICING, type CurrencyPricing } from "@/lib/gpt_currency";
import styles from "./gpt_Currency.module.css";

const PricingContext = createContext<CurrencyPricing>(USD_PRICING);
export function CurrencyProvider({ pricing, children }: { pricing: CurrencyPricing; children: ReactNode }) {
  return <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>;
}
export const useCurrencyPricing = () => useContext(PricingContext);
export function Money({ amount, base = "NGN" }: { amount: number; base?: "NGN" | "USD" }) {
  const pricing = useCurrencyPricing();
  return <span className={styles.amount} data-gpt-currency={pricing.currency}>{formatPrice(amount, pricing, base)}</span>;
}
export function CurrencyAttribution() {
  const pricing = useCurrencyPricing();
  if (!pricing.updatedAt) return null;
  return <small className={styles.credit}><a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates by Exchange Rate API</a></small>;
}
