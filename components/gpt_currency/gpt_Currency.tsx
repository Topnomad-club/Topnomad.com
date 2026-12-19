"use client";

import { createContext, useContext, type ReactNode } from "react";
import { formatPrice, USD_PRICING, type CurrencyPricing } from "@/data/gpt_currency";
import styles from "./gpt_Currency.module.css";

const PricingContext = createContext<CurrencyPricing>(USD_PRICING);
export function CurrencyProvider({ pricing, children }: { pricing: CurrencyPricing; children: ReactNode }) {
  return <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>;
}
export const useCurrencyPricing = () => useContext(PricingContext);
export function CurrencyCode() {
  return <>{useCurrencyPricing().currency}</>;
}
export function Money({ amount, base = "NGN" }: { amount: number; base?: "NGN" | "USD" }) {
  const pricing = useCurrencyPricing();
  const value = formatPrice(amount, pricing, base);
  return <span className={styles.amount} data-gpt-currency={pricing.currency}>{value}{!value.includes(pricing.currency) && " " + pricing.currency}</span>;
}
