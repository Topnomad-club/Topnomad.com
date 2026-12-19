import Footer from "@/components/gpt_SiteFooter";
import { CurrencyProvider } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, pricingForCurrency, supportedCurrency } from "@/data/gpt_currency";
import { getCurrencyPricing, getMarketRates } from "@/data/gpt_currencyServer";
import { JsonLd } from "@/components/gpt_seo/gpt_JsonLd";
import { catalogueJsonLd, chinaServicesJsonLd, homeShareImage, pageMetadata, tripJsonLd } from "@/data/gpt_seo";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import CampaignGallery from "@/components/gpt_CampaignGallery";
import { CAMPAIGNS, CHINA_CAMPAIGN } from "@/data/gpt_campaigns";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import { CampaignSalesPage } from "@/components/gpt_campaign_sales/gpt_CampaignSalesPage";
import ChinaCampaignPage from "@/components/gpt_campaign_sales/gpt_ChinaCampaignPage";
import { getCampaign } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";
import PlanFlow from "@/components/gpt_plan/gpt_PlanFlow";
import type { PublicContext } from "@/components/gpt_plan/gpt_planConfig";
import TripsIndex from "@/components/gpt_trips/gpt_TripsIndex";
import { parseTripFilters, TRIP_GALLERIES } from "@/components/gpt_trips/gpt_tripCatalogue";

import ServicePage from "@/components/gpt_ServicePage";
import { travelServices } from "@/data/gpt_services";

type CampaignRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: CampaignRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const { gpt_view: view } = await searchParams;
  if (slug === "gpt_services" && view === "services") return pageMetadata("/services", "Travel Services & Concierge | Top Nomads", "Explore visa assistance, flight and hotel booking, airport transfers, tours and group travel planning with Top Nomads. Request one service or a complete trip.", homeShareImage);
  if (view === "service") {
    const service = travelServices.find(item => item.slug === slug);
    if (!service) notFound();
    return pageMetadata(`/services/${slug}`, `${service.title} | Top Nomads`, service.description, { src: service.image, alt: service.title });
  }
  if (slug === "china" && view === "trip") {
    return pageMetadata("/campaigns/china", "China Travel Services | Top Nomads",
      "Get support for Canton Fair travel, first and repeat visits, group trips and scholarship applications. Compare the China service options and prices.",
      { src: CHINA_CAMPAIGN.coverImage, alt: CHINA_CAMPAIGN.coverAlt, width: 1536, height: 1024 });
  }
  if (slug === "gpt_trips" && view === "index") {
    return pageMetadata("/campaigns", "Trips Worth Making | Top Nomads",
      "Browse Top Nomads trips to Africa, Southeast Asia and Mexico. Compare dates, itineraries, prices and inclusions, or ask us to plan a custom journey.", homeShareImage);
  }
  if (slug === "gpt_plan" && view === "plan") {
    return pageMetadata("/plan", "Plan My Trip | Top Nomads",
      "Tell Top Nomads about your trip, visa or travel needs so our team can help you plan the next step.", homeShareImage, false);
  }
  if (view === "trip") {
    const trip = getCampaign(slug);
    if (!trip || trip.archived) return {};
    return pageMetadata(`/campaigns/${slug}`, `${trip.title} | Top Nomads`,
      `${trip.dateLabel.split(" · ")[0]}. ${trip.introduction} See what’s included and enquire about availability.`, trip.hero);
  }
  const campaign = [...TRIP_GALLERIES, ...CAMPAIGNS].find((entry) => entry.slug === slug);
  if (!campaign) return {};
  return pageMetadata(`/campaigns/${slug}/gallery`, `${campaign.title} Gallery | Top Nomads`,
    `Explore destination imagery for ${campaign.title} in the Top Nomads campaign gallery.`,
    { src: campaign.coverImage, alt: campaign.coverAlt }, false);
}

export default async function CampaignGalleryPage({ params, searchParams }: CampaignRouteProps) {
  const { slug } = await params;
  const view = (await searchParams).gpt_view;
  if (slug === "gpt_services" && view === "services") return <ServicePage />;
  if (view === "service") {
    const service = travelServices.find(item => item.slug === slug);
    if (!service) notFound();
    return <ServicePage service={service} />;
  }
  if (slug === "gpt_trips" && (await searchParams).gpt_view === "index") {
    const query = await searchParams;
    const params = new URLSearchParams();
    for (const key of ["q", "country", "region", "min", "max", "sort", "budgetCurrency"]) {
      const value = query[key];
      for (const entry of Array.isArray(value) ? value : value ? [value] : []) params.append(key, entry);
    }
    const pricing = await getCurrencyPricing();
    const filters = parseTripFilters(params);
    const localCurrency = supportedCurrency(params.get("budgetCurrency"));
    if (localCurrency) {
      const localPricing = pricingForCurrency(localCurrency, await getMarketRates());
      filters.min = baseBudget(filters.min, localPricing); filters.max = baseBudget(filters.max, localPricing);
    }
    return <CurrencyProvider pricing={pricing}><JsonLd data={catalogueJsonLd} /><TripsIndex initialFilters={filters} /></CurrencyProvider>;
  }
  if (slug === "gpt_plan" && (await searchParams).gpt_view === "plan") {
    const query = await searchParams;
    if (query.gpt_legacy === "enquire") {
      const interest = [query.tour, query.service, query.topic].find((value): value is string => typeof value === "string");
      redirect(interest ? `/plan?interest=${encodeURIComponent(interest.slice(0, 160))}` : "/plan");
    }
    const context: PublicContext = {};
    for (const key of ["type", "campaign", "tour", "service", "region", "destination", "interest"] as const) {
      const value = query[key];
      if (typeof value === "string" && value.length <= 200) context[key] = value;
    }
    const destinations = query.dest;
    context.dest = [...new Set((Array.isArray(destinations) ? destinations : destinations ? [destinations] : []).filter(country => (APPLY_COUNTRIES as readonly string[]).includes(country)))].join("|");
    const pricing = await getCurrencyPricing();
    return <><CurrencyProvider pricing={pricing}><PlanFlow key={JSON.stringify(context)} context={context} deliveryAvailable={Boolean(process.env.RESEND_API_KEY)} /></CurrencyProvider><Footer homePage={false} /></>;
  }
  if ((await searchParams).gpt_view === "trip") {
    if (slug === "china") {
      const pricing = await getCurrencyPricing();
      return <CurrencyProvider pricing={pricing}><JsonLd data={chinaServicesJsonLd(pricing)} /><ChinaCampaignPage image="/images/gpt_campaign_china_lantern_hero.webp" /></CurrencyProvider>;
    }
    const trip = getCampaign(slug);
    if (!trip) notFound();
    if (trip.archived) redirect("/campaigns/thailand-malaysia-singapore");
    const pricing = await getCurrencyPricing();
    return <CurrencyProvider pricing={pricing}><JsonLd data={tripJsonLd(trip, pricing)} /><CampaignSalesPage campaign={trip} /></CurrencyProvider>;
  }
  if (slug === "singapore-thailand-december-2026") redirect("/campaigns/thailand-malaysia-singapore/gallery");
  const campaign = [...TRIP_GALLERIES, ...CAMPAIGNS].find((entry) => entry.slug === slug);
  if (!campaign) notFound();
  return <><CampaignGallery campaign={campaign} /><Footer homePage={false} /></>;
}
