import type { Metadata } from "next";
import { ApplyPage } from "@/components/apply/ApplyPage";
import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { getCurrencyPricing } from "@/lib/gpt_currencyServer";

export const metadata: Metadata = {
  title: "Plan your trip: Top Nomads",
  description:
    "A three-minute profile so we can prepare for your consultation and match you with the right team.",
};

export default async function Page() {
  return <CurrencyProvider pricing={await getCurrencyPricing()}><ApplyPage /></CurrencyProvider>;
}
