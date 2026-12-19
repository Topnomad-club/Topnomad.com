// Migrated from topnomad-site/lib/content.ts, FAQ. Keep that application read-only.
// Only the obsolete "nothing else on the site carries a set price" clause is
// omitted: the new Singapore/Thailand campaign has a published price.
export const gptFaqs = (price: string, currency: string) => [
  {
    question: "What actually happens after I get in touch?",
    answer: "Start with Plan My Trip and share your dates, group size and what you want us to arrange. We review your request, confirm the details with you and prepare a priced plan.",
  },
  {
    question: "Do you help with visas and paperwork?",
    answer: "Yes. We guide documentation and visa application preparation. Decisions and processing timelines rest with the relevant authorities.",
  },
  {
    question: "Can I change my dates once something is booked?",
    answer: "Ask the team to review the change. Date changes and cancellation options depend on the booking and supplier terms, which the team confirms for your arrangements.",
  },
  {
    question: "Are your tours a fixed price, or do I need to ask for a quote?",
    answer: "Canopy & Coast starts at " + price + " per person for the entry-level tour. This is the starting tour price, not a deposit. Campaigns have their own published prices. Prices shown in " + currency + " per person; final billing currency confirmed at quote.",
  },
  {
    question: "Does the Top Nomads Academy certify our staff?",
    answer: "No. The Academy prepares and trains your team against the standard your guests already expect; it does not certify anyone. Assessment sits with the relevant national body, not with us.",
  },
  {
    question: "Who do you work with?",
    answer: "The FCTA Tourism Department, the Pan-African Psychology Union and the Overseas Tourism Promotion Ambassador of Liaocheng.",
  },
] as const;
