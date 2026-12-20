import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CampaignSalesPage } from "@/components/gpt_campaign/gpt_CampaignSalesPage";
import { campaigns } from "@/lib/gpt_campaigns";
import TripsIndex from "@/components/gpt_trips/gpt_TripsIndex";
import { parseTripFilters } from "@/components/gpt_trips/gpt_tripCatalogue";
import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, formatPrice, pricingForCurrency, supportedCurrency } from "@/lib/gpt_currency";
import { getCurrencyPricing, getMarketRates } from "@/lib/gpt_currencyServer";

type Props = { params: Promise<{ gpt_slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const publicCampaign = (slug: string) => {
  if (slug === "singapore-thailand-december-2026") redirect("/campaigns/thailand-malaysia-singapore");
  return campaigns.find((item) => item.slug === slug);
};

// The adapter also serves the query-dependent collection. Do not opt this segment
// into static fallback generation: an unknown index slug would then fail at runtime.

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).gpt_slug;
  if (slug === "gpt_index") return {
    title: "Trips worth making | Top Nomads",
    description: "Considered journeys. The details, handled. Browse Top Nomads' group-trip packages and find your next journey.",
    alternates: { canonical: "/campaigns" },
    openGraph: { title: "Trips worth making | Top Nomads", url: "/campaigns", images: [{ url: campaigns[0].hero.src, width: campaigns[0].hero.width, height: campaigns[0].hero.height }] },
  };
  const campaign = publicCampaign(slug);
  if (!campaign) notFound();
  const title = `${campaign.title}: ${campaign.promise} | Top Nomads`;
  const description = `${campaign.dateLabel}. ${campaign.introduction} ${formatPrice(campaign.price, await getCurrencyPricing())} per person.`;
  return {
    title,
    description,
    alternates: { canonical: `/campaigns/${campaign.slug}` },
    openGraph: {
      title,
      description,
      url: `/campaigns/${campaign.slug}`,
      siteName: "Top Nomads",
      type: "website",
      locale: "en_NG",
      images: [{ url: campaign.hero.src, width: campaign.hero.width, height: campaign.hero.height, alt: campaign.hero.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [campaign.hero.src] },
  };
}

export default async function CampaignPage({ params, searchParams }: Props) {
  const slug = (await params).gpt_slug;
  const pricing = await getCurrencyPricing();
  if (slug === "gpt_index") {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(await searchParams)) {
      if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
      else if (value !== undefined) query.set(key, value);
    }
    const filters = parseTripFilters(query);
    // Native GET budget fields are local; enhanced URLs and old links are NGN.
    const budgetCurrency = supportedCurrency(query.get("budgetCurrency"));
    if (budgetCurrency) {
      const budgetPricing = pricingForCurrency(budgetCurrency, await getMarketRates());
      if (budgetPricing.currency === budgetCurrency) {
        filters.min = baseBudget(filters.min, budgetPricing);
        filters.max = baseBudget(filters.max, budgetPricing);
      } else { filters.min = ""; filters.max = ""; }
    }
    return <CurrencyProvider pricing={pricing}><TripsIndex initialFilters={filters} /></CurrencyProvider>;
  }
  const campaign = publicCampaign(slug);
  if (!campaign) notFound();
  return <CurrencyProvider pricing={pricing}><CampaignSalesPage campaign={campaign} /></CurrencyProvider>;
}
