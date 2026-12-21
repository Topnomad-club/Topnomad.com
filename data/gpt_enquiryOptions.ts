// Founder-approved enquiry options. Keep in sync with v1 lib/content.ts.
export const APPLY_STAY_PREFERENCE = {
  label: "When you’re away, where do you usually call home?",
  hint: "Choose the option closest to where you typically stay.",
  options: [
    "With friends or relatives",
    "An Airbnb or holiday rental",
    "A 3-star hotel",
    "A 4-star hotel",
    "A villa, private resort or presidential suite",
  ],
} as const;

export const APPLY_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola",
  "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus",
  "Belgium", "Belize", "Benin", "Bhutan", "Bolivia",
  "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria",
  "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon",
  "Canada", "Central African Republic", "Chad", "Chile", "China",
  "Colombia", "Comoros", "Congo", "Costa Rica", "Côte d'Ivoire", "Croatia",
  "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia",
  "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia",
  "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala",
  "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel",
  "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya",
  "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia",
  "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali",
  "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico",
  "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco",
  "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands",
  "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea",
  "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine",
  "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines",
  "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino",
  "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia",
  "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia",
  "Solomon Islands", "Somalia", "South Africa", "South Korea",
  "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden",
  "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand",
  "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia",
  "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine",
  "United Arab Emirates", "United Kingdom", "United States", "Uruguay",
  "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe",
] as const;

export const APPLY_BUDGETS = [
  { value: "< $2k", label: "Under $2,000", minUsd: null, maxUsd: 2000, hint: "Below our concierge range for now" },
  { value: "$2k-$5k", tier: "Explorer", label: "$2,000 – $5,000", minUsd: 2000, maxUsd: 5000, hint: "Standard concierge service" },
  { value: "$5k-$10k", tier: "Voyager", label: "$5,000 – $10,000", minUsd: 5000, maxUsd: 10000, hint: "VIP logistics & full audit" },
  { value: "> $10k", tier: "Sovereign", label: "Above $10,000", minUsd: 10000, maxUsd: null, hint: "White-glove, end-to-end management" },
] as const;

export const APPLY_TRAVELLER_TYPES = [
  {
    value: "Program/Event Organizer",
    label: "Program / Event Organiser",
    hint: "Retreats, cultural events, group experiences",
  },
  {
    value: "Business Tourist",
    label: "Business Traveller",
    hint: "Corporate, MICE, incentive travel",
  },
  {
    value: "Leisure Tourist",
    label: "Leisure Traveller",
    hint: "Safari, culture, diaspora homecoming",
  },
] as const;

export const APPLY_GROUP_SIZES = [
  { value: "1", label: "Solo traveller" },
  { value: "2-4", label: "2–4 travellers" },
  { value: "5-9", label: "5–9 travellers" },
  { value: "10-20", label: "10–20 travellers" },
  { value: "20+", label: "20+ travellers" },
] as const;

export const APPLY_PURPOSES = [
  { value: "Conference/event", label: "Conference / Event" },
  { value: "Business meetings", label: "Business Meetings" },
  { value: "Cultural leisure", label: "Cultural & Leisure" },
  /* Founder's revision list, item 6 (15 Sept): "Change incentives to others".
     It is the catch-all, so it stays last. The `value` is renamed alongside
     the label here — unlike APPLY_GROUP_SIZES above, this value is not a
     stable code but free prose emailed verbatim as "Trip purpose: <value>"
     (app/api/tnc-intake/route.ts), so leaving it as "Incentive trip" would
     have kept sending the team the exact wording just retired. */
  { value: "Others", label: "Others" },
] as const;
