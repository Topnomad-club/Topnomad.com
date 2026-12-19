export const CHINA_OFFERS = [
  { title: "Canton Fair (Normal)", summary: "Visa support for your Canton Fair visit. Allow about 6 weeks.", price: 300000 },
  { title: "Canton Fair (Express)", summary: "Faster visa support for your Canton Fair visit. Allow about 3 weeks.", price: 600000 },
  { title: "First-Time Traveller to China (TE)", summary: "Visa application support for your first visit to China.", price: 3900000 },
  { title: "Regular Visitor", summary: "Visa application support for repeat visitors to China.", price: 780000 },
  { title: "Group of 5 Tourists", summary: "Visa application support for a group of five tourists.", price: 2600000 },
  { title: "Scholarship (Undergraduate / Postgraduate)", summary: "Visa support for undergraduate or postgraduate study in China.", price: 4420000 },
] as const;

export function chinaEnquiryHref(interest: string) {
  return `/plan?${new URLSearchParams({ type: "visa", dest: "China", interest: `China: ${interest}` })}`;
}
