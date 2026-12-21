export type ProcessStep = {
  id: "01" | "02" | "03";
  title: string;
  body: string;
  desktopImage: string;
  mobileImage: string;
  imageAlt: string;
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: "01",
    title: "Start with your journey",
    body: "Tell us where you want to go, when you plan to travel and what matters most.",
    desktopImage: "/images/gpt_step_01_journey_desktop.webp",
    mobileImage: "/images/gpt_step_01_journey_mobile.webp",
    imageAlt: "Three Black women travellers moving through a bright terminal with rolling luggage.",
  },
  {
    id: "02",
    title: "We build the plan",
    body: "We research, coordinate and vet the details, then prepare a clear quote.",
    desktopImage: "/images/gpt_step_02_plan_desktop.webp",
    mobileImage: "/images/gpt_step_02_plan_mobile.webp",
    imageAlt: "Two Black African coordinators researching together around a map, laptop and notebook.",
  },
  {
    id: "03",
    title: "Travel with support",
    body: "Your bookings are checked and someone stays reachable while you are away.",
    desktopImage: "/images/gpt_step_03_support_desktop.webp",
    mobileImage: "/images/gpt_step_03_support_mobile.webp",
    imageAlt: "A Black African local coordinator waiting beside a prepared transfer vehicle at a hotel arrival point.",
  },
];
