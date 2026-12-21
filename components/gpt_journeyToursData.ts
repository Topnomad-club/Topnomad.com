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
    copy: "Visas, research, itinerary planning and bookings.",
    desktopSrc: "/images/gpt_before_home_panorama.webp",
    mobileSrc: "/images/gpt_before_home_mobile.webp",
    desktopAlt: "A woman planning a journey on a laptop at a sunlit dining table at home",
    mobileAlt: "A woman planning a journey on a laptop at a sunlit dining table at home",
    enterFrom: "left",
  },
  {
    id: "between",
    label: "BETWEEN",
    copy: "Flights, drivers, transfers and check-ins.",
    desktopSrc: "/images/gpt_between_flight_panorama.webp",
    mobileSrc: "/images/gpt_between_flight_mobile.webp",
    desktopAlt: "An aircraft wing above a field of clouds in clear daylight",
    mobileAlt: "An aircraft wing above a field of clouds in clear daylight",
    enterFrom: "right",
  },
  {
    id: "there",
    label: "THERE",
    copy: "Stays, curated local experiences, reachable support and changes handled.",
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
    imageSrc: "/images/gpt_curated_tour_01.webp",
    alt: "Travellers crossing a suspended walkway through a dense green forest canopy",
  },
  {
    id: "tour-2",
    isInherited: false,
    imageSrc: "/images/gpt_curated_tour_02.webp",
    alt: "Hands selecting richly patterned textiles in a market",
  },
  {
    id: "tour-3",
    isInherited: false,
    imageSrc: "/images/gpt_curated_tour_03.webp",
    alt: "A traveller pausing beside a canal, stone bridge and traditional waterside buildings",
  },
  {
    id: "tour-4",
    isInherited: false,
    imageSrc: "/images/gpt_curated_tour_04.webp",
    alt: "A quiet road leading toward a monumental rock formation beneath an open sky",
  },
];
