import { TRIP_GALLERIES } from "@/components/gpt_trips/gpt_tripCatalogue";

export type CampaignGalleryImage = {
  id: string;
  src: string;
  alt: string;
  title: string;
  aspectRatio: number;
  illustrative?: boolean;
};

export type Campaign = {
  slug: string;
  title: string;
  titleLines: string[];
  statement: string;
  summary: string;
  dateLabel?: string;
  coverImage: string;
  coverSrcSet: string;
  coverAlt: string;
  coverPosition: string;
  gallery: CampaignGalleryImage[];
  detailsHref?: string;
};

// China is a services campaign with its own offer catalogue.
export const CHINA_CAMPAIGN = {
  slug: "china",
  title: "China",
  titleLines: ["China"],
  statement: "Your next move starts here.",
  summary: "Explore Top Nomads’ China services for business, leisure and education.",
  detailsHref: "/campaigns/china",
  coverImage: "/images/gpt_campaign_china_lantern_hero.webp",
  coverSrcSet: "",
  coverAlt: "An orange paper lantern with a leather suitcase handle and luggage tag.",
  coverPosition: "center",
  gallery: [{
    id: "china-campaign-welcome",
    src: "/images/gpt_spotlight_china_campaign_1536.webp",
    alt: "AI-generated illustrative portrait of a traveller in a Chinese temple courtyard.",
    title: "A China journey",
    aspectRatio: 1.5,
    illustrative: true,
  }, {
    id: "china-great-wall",
    src: "/images/gpt_spotlight_china_v2_1536.webp",
    alt: "AI-generated illustrative image of the Great Wall and mountain ridges, not a photograph of a Top Nomads trip.",
    title: "The Great Wall, China",
    aspectRatio: 1.5,
    illustrative: true,
  }],
} satisfies Campaign;

export const CAMPAIGNS: readonly Campaign[] = [
  ...TRIP_GALLERIES,
  CHINA_CAMPAIGN,
];

export const ACTIVE_CAMPAIGN = CAMPAIGNS[0];
