import type { Campaign } from "./gpt_salesCampaigns";
import { campaignBookingMessage, campaignDuration, destinationDuration } from "./gpt_salesCampaigns";

export type CampaignRequestOption = {
  id: string;
  kind: "full" | "destination";
  title: string;
  detail: string;
  message: string;
};

export function campaignRequestEndpoint(campaign: Campaign): string {
  if (!/^[1-9]\d{7,14}$/.test(campaign.whatsappNumber)) {
    throw new Error("A valid WhatsApp number is required for campaign requests.");
  }
  return `https://wa.me/${campaign.whatsappNumber}`;
}

export function campaignRequestOptions(campaign: Campaign): CampaignRequestOption[] {
  const full: CampaignRequestOption = {
    id: "full-journey",
    kind: "full",
    title: "The full journey",
    detail: `${campaignDuration(campaign)} across all listed destinations`,
    message: campaignBookingMessage(campaign),
  };
  const destinations = campaign.journey.filter((card) => card.kind === "destination");
  return [full, ...destinations.map((destination) => ({
    id: destination.id,
    kind: "destination" as const,
    title: `${destination.title} only`,
    detail: destination.days ? `${destinationDuration(destination)} in the listed package` : "Separate dates and duration to discuss",
    message: campaignBookingMessage(campaign, destination),
  }))];
}

export function campaignCustomTripUrl(campaign: Campaign): string {
  return `/plan?interest=${encodeURIComponent(`A different trip inspired by ${campaign.title}`)}`;
}
