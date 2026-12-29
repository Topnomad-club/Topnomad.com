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

function cover(name: string, width = 1536) {
  return {
    coverImage: "/images/gpt_spotlight_" + name + "_1536.webp",
    coverSrcSet: [640, 960, width].map((size, index) =>
      "/images/gpt_spotlight_" + name + "_" + (index === 2 ? 1536 : size) + ".webp " + size + "w",
    ).join(", "),
  };
}

// China is a services campaign with its own offer catalogue.
export const CHINA_CAMPAIGN = {
  slug: "china",
  title: "China",
  titleLines: ["China"],
  statement: "Your next move starts here.",
  summary: "Explore Top Nomads’ China services for business, leisure and education.",
  detailsHref: "/campaigns/china",
  ...cover("china_campaign"),
  coverAlt: "University campus beside a pond in China. Illustrative destination photograph; not a partner campus.",
  coverPosition: "66% 46%",
  gallery: [{
    id: "china-campaign-welcome",
    src: "/images/gpt_spotlight_china_campaign_1536.webp",
    alt: "University campus beside a pond in China. Illustrative destination photograph; not a partner campus.",
    title: "A China journey",
    aspectRatio: 1.5,
    illustrative: false,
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
  ...TRIP_GALLERIES.map((trip) => trip.slug === "thailand-malaysia-singapore" ? {
    ...trip,
    titleLines: ["Thailand, Malaysia", "& Singapore"],
    ...cover("singapore"),
    coverAlt: "Wat Arun temple in Bangkok at dusk.",
    coverPosition: "center",
  } : trip),
  CHINA_CAMPAIGN,
];

export const ACTIVE_CAMPAIGN = CAMPAIGNS[0];
