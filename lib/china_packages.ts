/* China packages: names, lines and NGN prices from the founder's "China, handled" flyer (30 Nov 2026).
   Change a price here first, then on the flyer. Prices are authored in NGN and converted for display. */
export type ChinaPackage = { id: string; title: string; line: string; price: number; unit?: string };


export const chinaPackages: readonly ChinaPackage[] = [
  { id: "canton-fair", title: "Canton Fair Concierge", line: "Walk the world's biggest trade fair with someone who knows the halls.", price: 520_000 },
  { id: "first-time", title: "First Time in China", line: "Your first trip, planned end to end. You just arrive.", price: 3_900_000 },
  { id: "return-visitor", title: "Return Visitor", line: "You know China. We handle the paperwork, fast.", price: 780_000 },
  { id: "together", title: "China, Together", line: "One price for five friends or family.", price: 2_600_000, unit: "per group of 5" },
  { id: "scholarship", title: "The China Scholarship Pathway", line: "Undergraduate or postgraduate, from shortlist to application.", price: 4_420_000 },
];

export const CHINA_DISCLAIMERS = [
  "Visas are issued at the discretion of the Chinese embassy. Approval is not guaranteed.",
  "Scholarships are awarded by the university or government. No award is guaranteed.",
] as const;
