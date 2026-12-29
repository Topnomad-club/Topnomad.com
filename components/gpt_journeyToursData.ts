export type BandId = "before" | "between" | "there";

export interface JourneyBand {
  id: BandId;
  label: string;
  copy: string;
  desktopSrc: string;
  expandedSrc?: string;
  mobileSrc: string;
  desktopAlt: string;
  mobileAlt: string;
  enterFrom: "left" | "right";
}

export interface TourCard {
  id: string;
  isInherited: boolean;
  imageSrc?: string;
  alt: string;
}

export const JOURNEY_BANDS: JourneyBand[] = [
  {
    id: "before",
    label: "BEFORE",
    copy: "Visa support, research, itinerary and bookings.",
    desktopSrc: "/images/gpt_before_home_panorama.webp",
    mobileSrc: "/images/gpt_before_home_mobile.webp",
    desktopAlt: "A woman planning a journey on a laptop at a sunlit dining table at home",
    mobileAlt: "A woman planning a journey on a laptop at a sunlit dining table at home",
    enterFrom: "left",
  },
  {
    id: "between",
    label: "BETWEEN",
    copy: "Flights, transfers and check-ins.",
    desktopSrc: "/images/gpt_between_flight_panorama.webp",
    mobileSrc: "/images/gpt_between_flight_mobile.webp",
    desktopAlt: "An aircraft wing above a field of clouds in clear daylight",
    mobileAlt: "An aircraft wing above a field of clouds in clear daylight",
    enterFrom: "right",
  },
  {
    id: "there",
    label: "THERE",
    copy: "Stays, local experiences and help when plans change.",
    desktopSrc: "/images/gpt_there_traveller_panorama.webp",
    expandedSrc: "/images/gpt_there_traveller_expanded.webp",
    mobileSrc: "/images/gpt_there_traveller_mobile.webp",
    desktopAlt: "A traveller looking upward inside a sunlit timber lattice atrium",
    mobileAlt: "A traveller looking upward inside a sunlit timber lattice atrium",
    enterFrom: "left",
  },
];

// Normalized crop of the expanded master. The static panorama is extracted
// from precisely this rectangle, so enhancement never changes the scene.
export const THERE_PHOTO = {
  width: 2172,
  height: 724,
  crop: { x: 0, y: 285 / 724, width: 1, height: 280 / 724 },
  position: { x: 0.7, y: 0.5 },
};

export const TOUR_CARDS: TourCard[] = [
  {
    id: "tour-0",
    isInherited: true,
    alt: "A traveller looking upward inside a sunlit timber lattice atrium",
  },
  {
    id: "tour-1",
    isInherited: false,
    imageSrc: "/images/stock/pexels-27720737.webp",
    alt: "Maasai men in traditional attire in Kenya.",
  },
  {
    id: "tour-2",
    isInherited: false,
    imageSrc: "/images/stock/pexels-36808365.webp",
    alt: "Participants wearing traditional clothing at a Nigerian cultural celebration.",
  },
  {
    id: "tour-3",
    isInherited: false,
    imageSrc: "/images/stock/pexels-29972526.webp",
    alt: "A mango vendor at a street market in Zanzibar.",
  },
  {
    id: "tour-4",
    isInherited: false,
    imageSrc: "/images/stock/pexels-37395705.webp",
    alt: "Women in traditional Hanfu at an ancient gate in China.",
  },
];
