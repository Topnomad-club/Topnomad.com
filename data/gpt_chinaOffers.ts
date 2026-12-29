export const CHINA_OFFERS = [
  { title: "First-time visitor visa", summary: "Visa application support for your first visit to China.", price: 2250000 },
  { title: "Regular visitor visa", summary: "Visa application support for repeat visitors to China.", price: 450000 },
  { title: "Group visa, five tourists", summary: "Visa application support for a group of five tourists.", price: 1500000 },
  { title: "Canton Fair visa, normal", summary: "Visa application support for Canton Fair buyers. Approximately six weeks. Embassy fees are extra.", price: 300000 },
  { title: "Canton Fair visa, express", summary: "Visa application support for Canton Fair buyers. Approximately three weeks. Embassy fees are extra.", price: 600000 },
] as const;

export function chinaEnquiryHref(interest: string) {
  return `/plan?${new URLSearchParams({ type: "visa", dest: "China", interest: `China: ${interest}` })}`;
}
