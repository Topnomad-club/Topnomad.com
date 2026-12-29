import type { Metadata } from "next";
import { SITE_CONTACT as CONTACT, SITE_SOCIALS } from "@/data/gpt_siteContact";
import { CHINA_OFFERS } from "@/data/gpt_chinaOffers";
import { convertedAmount, type CurrencyPricing } from "@/data/gpt_currency";
import { SITE_URL } from "@/data/gpt_indexing";
import { campaigns, type Campaign } from "@/components/gpt_campaign_sales/gpt_salesCampaigns";

type PreviewImage = { src: string; alt: string; width?: number; height?: number };

export function pageMetadata(path: string, title: string, description: string, image: PreviewImage, index = true): Metadata {
  const url = SITE_URL + path;
  const images = [{ url: SITE_URL + image.src, alt: image.alt, width: image.width, height: image.height }];
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: { type: "website", siteName: "Top Nomads", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export const homeShareImage = {
  src: "/images/gpt_hero_environment.webp",
  alt: "A coastal terrace looking out over the sea",
  width: 1920,
  height: 1080,
};

// Honesty constraint: publish only claims visible on the page and backed by
// approved business facts. Never infer ratings, reviews, availability or dates.
// An offer price must match the currency and amount shown in that response.
export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Top Nomads",
  url: `${SITE_URL}/`,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  "@id": `${SITE_URL}/#organization`,
  name: "Top Nomads",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/gpt_mark_square.png`,
  slogan: "African roots · Global routes",
  description: "A tourism concierge. One team plans your trip, handles the visa, books flights, stays, tours and transfers, and stays reachable while you travel.",
  email: CONTACT.email,
  telephone: CONTACT.phone,
  identifier: { "@type": "PropertyValue", propertyID: "CAC RC number", value: "8835619" },
  address: { "@type": "PostalAddress", streetAddress: "47 Danaturu Crescent, Garki Mall" },
  sameAs: SITE_SOCIALS.map(social => social.href),
};

export function tripJsonLd(trip: Campaign, pricing: CurrencyPricing) {
  const price = convertedAmount(trip.price, trip.baseCurrency ?? "NGN", pricing);
  const url = `${SITE_URL}/campaigns/${trip.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": trip.kind === "visa" ? "Service" : "TouristTrip",
    name: trip.title,
    description: `${trip.introduction} ${trip.handledDescription}`,
    url,
    image: `${SITE_URL}${trip.hero.src}`,
    ...(trip.kind !== "visa" && { itinerary: {
      "@type": "ItemList",
      itemListElement: trip.journey.filter((card) => card.kind === "destination").map((card, index) => ({
        "@type": "ListItem", position: index + 1, item: { "@type": "Place", name: card.title, description: card.days ? `${card.days} ${card.days === 1 ? "day" : "days"}` : "Dates and duration confirmed with the team" },
      })),
    } }),
    provider: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": trip.priceFrom ? "AggregateOffer" : "Offer",
      ...(trip.priceFrom ? { lowPrice: price ?? trip.price } : { price: price ?? trip.price }),
      priceCurrency: price === null ? trip.baseCurrency ?? "NGN" : pricing.currency,
      url,
      description: `${trip.kind === "visa" ? `Visa assistance only${trip.offers ? ". Embassy fees extra" : ""}` : (trip.priceBasis ? "Per person, based on room sharing" : "Per person")}. ${trip.dateLabel}.`,
    },
  };
}

export const catalogueJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Top Nomads trips",
  url: `${SITE_URL}/campaigns`,
  itemListElement: campaigns.map((trip, index) => ({ "@type": "ListItem", position: index + 1, url: `${SITE_URL}/campaigns/${trip.slug}`, name: trip.title })),
};

export const chinaServicesJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "China travel services",
  serviceType: "Visa services for business and leisure",
  url: `${SITE_URL}/campaigns/china`,
  provider: { "@id": `${SITE_URL}/#organization` },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "China travel services",
    itemListElement: CHINA_OFFERS.map(offer => ({
      "@type": "Offer",
      price: offer.price,
      priceCurrency: "NGN",
      itemOffered: { "@type": "Service", name: offer.title, description: offer.summary },
    })),
  },
};
