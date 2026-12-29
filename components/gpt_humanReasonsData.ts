export type HumanReason = {
  id: string;
  label: string;
  body: string;
  mainImage: string;
  mainAlt: string;
  detailImage: string;
  detailAlt: string;
  mainPosition?: string;
  detailPosition?: string;
};

/** Local stills from reviewed Pexels clips. Source registry records commercial-use provenance. */
export const HUMAN_REASONS: HumanReason[] = [
  {
    id: "time-away",
    label: "Time away",
    body: "A change of pace, shaped around how you want to spend it.",
    mainImage: "/images/stock/pexels-3015535.webp",
    mainAlt: "A woman walking through traditional Moroccan architecture.",
    detailImage: "/images/stock/pexels-3015535.webp",
    detailAlt: "A woman walking through traditional Moroccan architecture.",
    mainPosition: "52% 50%",
    detailPosition: "55% 48%",
  },
  {
    id: "going-home",
    label: "Going home",
    body: "A return home. A chance to reconnect with the people who matter most.",
    mainImage: "/images/stock/pexels-7246492.webp",
    mainAlt: "Two people clasping hands.",
    detailImage: "/images/stock/pexels-7246492.webp",
    detailAlt: "Two people clasping hands.",
    mainPosition: "58% 50%",
    detailPosition: "50% 48%",
  },
  {
    id: "more-than-one-stop",
    label: "More than one stop",
    body: "Several places, held together as one considered journey.",
    mainImage: "/images/stock/pexels-6180871.webp",
    mainAlt: "A leisure couple sitting and looking at a map.",
    detailImage: "/images/stock/pexels-6180871.webp",
    detailAlt: "A leisure couple sitting and looking at a map.",
    mainPosition: "48% 50%",
    detailPosition: "45% 55%",
  },
  {
    id: "occasion-that-matters",
    label: "An occasion that matters",
    body: "Travel arranged around the moment, the people and everything it takes to arrive.",
    mainImage: "/images/stock/pexels-9352880.webp",
    mainAlt: "Friends sharing a toast outdoors.",
    detailImage: "/images/stock/pexels-9352880.webp",
    detailAlt: "Friends sharing a toast outdoors.",
    mainPosition: "50% 48%",
    detailPosition: "58% 50%",
  },
  {
    id: "travelling-together",
    label: "Travelling together",
    body: "The moving parts coordinated so the group can move together.",
    mainImage: "/images/stock/pexels-9352878.webp",
    mainAlt: "Friends relaxing together by the sea.",
    detailImage: "/images/stock/pexels-9352878.webp",
    detailAlt: "Friends relaxing together by the sea.",
    mainPosition: "56% 50%",
    detailPosition: "52% 52%",
  },
  {
    id: "extra-coordination",
    label: "Extra coordination",
    body: "More details to hold, with clear planning and reachable support throughout.",
    mainImage: "/images/stock/pexels-27861216.webp",
    mainAlt: "A warmly lit tropical cafe with lush plants.",
    detailImage: "/images/stock/pexels-27861216.webp",
    detailAlt: "A warmly lit tropical cafe with lush plants.",
    mainPosition: "55% 48%",
    detailPosition: "50% 50%",
  },
];
