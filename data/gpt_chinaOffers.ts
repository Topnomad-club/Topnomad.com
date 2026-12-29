export const CHINA_OFFERS = [
  { title: "First-Time Traveller to China (TE)", summary: "Visa application support for your first visit to China.", price: 2250000 },
  { title: "Regular Visitor", summary: "Visa application support for repeat visitors to China.", price: 450000 },
  { title: "Group of 5 Tourists", summary: "Visa application support for a group of five tourists.", price: 1500000 },
] as const;

export function chinaEnquiryHref(interest: string) {
  return `/plan?${new URLSearchParams({ type: "visa", dest: "China", interest: `China: ${interest}` })}`;
}
