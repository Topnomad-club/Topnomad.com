import type { Campaign } from "@/lib/gpt_campaigns";
import { campaignBookingMessage } from "@/lib/gpt_campaigns";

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
    detail: `${campaign.days} days across all listed destinations`,
    message: campaignBookingMessage(campaign),
  };
  const destinations = campaign.journey.filter((card) => card.kind === "destination");
  return [full, ...destinations.map((destination) => ({
    id: destination.id,
    kind: "destination" as const,
    title: `${destination.title} only`,
    detail: `${destination.days} ${destination.days === 1 ? "day" : "days"} in the listed package`,
    message: campaignBookingMessage(campaign, destination),
  }))];
}

export function campaignCustomTripUrl(campaign: Campaign): string {
  const url = new URL(campaignRequestEndpoint(campaign));
  url.searchParams.set("text", `Hello Top Nomads, I saw your ${campaign.title} package, but I'd like to plan a different trip. Please help me discuss my preferred destinations, dates, number of travellers and budget.`);
  return url.toString();
}
