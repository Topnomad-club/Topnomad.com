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
    desktopImage: "/images/stock/pexels-6073571.webp",
    mobileImage: "/images/stock/pexels-6073571.webp",
    imageAlt: "A woman walking along a tropical resort boardwalk.",
  },
  {
    id: "02",
    title: "We build the plan",
    body: "We research, coordinate and vet the details, then prepare a clear quote.",
    desktopImage: "/images/stock/pexels-7429830.webp",
    mobileImage: "/images/stock/pexels-7429830.webp",
    imageAlt: "A person planning travel using a world map and passport.",
  },
  {
    id: "03",
    title: "Travel with support",
    body: "Your bookings are checked and someone stays reachable while you are away.",
    desktopImage: "/images/stock/pexels-6474637.webp",
    mobileImage: "/images/stock/pexels-6474637.webp",
    imageAlt: "Guests walking through a hotel with a bellboy behind them.",
  },
];
