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

/**
 * Photography is explicitly provisional. These images already existed in
 * the legacy Top Nomads workspace and keep the approved composition testable
 * without inventing or generating production assets. Replace the paths and
 * alternative text together when final photography is approved.
 */
export const HUMAN_REASONS: HumanReason[] = [
  {
    id: "time-away",
    label: "Time away",
    body: "A change of pace, shaped around how you want to spend it.",
    mainImage: "/images/gpt_reason_01_main_placeholder.png",
    mainAlt: "Traveller walking through a sunlit historic courtyard.",
    detailImage: "/images/gpt_reason_01_detail_placeholder.png",
    detailAlt: "Traveller arriving in a warmly lit hotel room.",
    mainPosition: "52% 50%",
    detailPosition: "55% 48%",
  },
  {
    id: "going-home",
    label: "Going home",
    body: "A return home. A chance to reconnect with the people who matter most.",
    mainImage: "/images/gpt_reason_02_main_placeholder.png",
    mainAlt: "Two travellers arriving at a home in the evening light.",
    detailImage: "/images/gpt_reason_02_detail_placeholder.png",
    detailAlt: "A person looking across a city from a familiar room at dusk.",
    mainPosition: "58% 50%",
    detailPosition: "50% 48%",
  },
  {
    id: "more-than-one-stop",
    label: "More than one stop",
    body: "Several places, held together as one considered journey.",
    mainImage: "/images/gpt_reason_03_main_placeholder.png",
    mainAlt: "A traveller coordinating several routes with a map and laptop.",
    detailImage: "/images/gpt_reason_03_detail_placeholder.png",
    detailAlt: "Hands tracing a route across a folded map near an airport.",
    mainPosition: "48% 50%",
    detailPosition: "45% 55%",
  },
  {
    id: "occasion-that-matters",
    label: "An occasion that matters",
    body: "Travel arranged around the moment, the people and everything it takes to arrive.",
    mainImage: "/images/gpt_reason_04_main_placeholder.png",
    mainAlt: "A traveller looking across a city before an important gathering.",
    detailImage: "/images/gpt_reason_04_detail_placeholder.png",
    detailAlt: "A traveller crossing an airport concourse with luggage.",
    mainPosition: "50% 48%",
    detailPosition: "58% 50%",
  },
  {
    id: "travelling-together",
    label: "Travelling together",
    body: "The moving parts coordinated so the group can move together.",
    mainImage: "/images/gpt_reason_05_main_placeholder.png",
    mainAlt: "A small group boarding a coach together.",
    detailImage: "/images/gpt_reason_05_detail_placeholder.png",
    detailAlt: "Two travellers considering a shared route on a map.",
    mainPosition: "56% 50%",
    detailPosition: "52% 52%",
  },
  {
    id: "extra-coordination",
    label: "Extra coordination",
    body: "More details to hold, with clear planning and reachable support throughout.",
    mainImage: "/images/gpt_reason_06_main_placeholder.png",
    mainAlt: "A driver waiting beside a vehicle at an airport pickup point.",
    detailImage: "/images/gpt_reason_06_detail_placeholder.png",
    detailAlt: "Travel documents being carefully reviewed and organised.",
    mainPosition: "55% 48%",
    detailPosition: "50% 50%",
  },
];
