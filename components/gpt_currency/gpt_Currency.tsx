"use client";

import { createContext, useContext, type ReactNode } from "react";
import { convertedAmount, formatCurrency, formatPrice, USD_PRICING, type CurrencyPricing } from "@/data/gpt_currency";
import styles from "./gpt_Currency.module.css";

const PricingContext = createContext<CurrencyPricing>(USD_PRICING);
export function CurrencyProvider({ pricing, children }: { pricing: CurrencyPricing; children: ReactNode }) {
  return <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>;
}
export const useCurrencyPricing = () => useContext(PricingContext);
export function Money({ amount, base = "NGN" }: { amount: number; base?: "NGN" | "USD" }) {
  const pricing = useCurrencyPricing();
  const available = convertedAmount(amount, base, pricing) !== null;
  return <span className={styles.amount} data-gpt-currency={available ? pricing.currency : base}>{available ? formatPrice(amount, pricing, base) : formatCurrency(amount, base)}</span>;
}
