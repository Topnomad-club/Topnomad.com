import { APPLY_COUNTRIES, APPLY_BUDGETS, APPLY_TRAVELLER_TYPES, APPLY_PURPOSES, APPLY_STAY_PREFERENCE } from "@/data/gpt_enquiryOptions";
import { campaigns, campaignFormContext, getCampaign } from "../gpt_campaign_sales/gpt_salesCampaigns";
import { formatPrice, type CurrencyPricing } from "@/data/gpt_currency";

export const PATHS = [
  { id: "trip", label: "Plan a complete trip", description: "From destination to the details around it." },
  { id: "visa", label: "Apply for or manage a visa", description: "Get guidance and support for your visa." },
  { id: "campaign", label: "Join a current campaign trip", description: "Take part in a shared journey." },
  { id: "tour", label: "Choose a curated tour", description: "Travel on a thoughtfully designed route." },
  { id: "service", label: "Arrange a travel service", description: "Set up what you need for your trip." },
  { id: "group", label: "Plan a group or event journey", description: "Travel together for a team, group or event." },
  { id: "unsure", label: "I am not sure yet", description: "Help me explore the right option." },
] as const;

export type PathId = typeof PATHS[number]["id"];
export type Answers = Record<string, string | string[]>;
export type PublicContext = Partial<Record<"type" | "campaign" | "tour" | "service" | "region" | "interest" | "dest" | "destination", string>>;
export type Field = {
  id: string; label: string; type?: "text" | "date" | "time" | "daterange" | "number" | "textarea" | "select" | "checkboxes" | "countries" | "budget";
  required?: boolean; hint?: string; options?: readonly string[]; min?: number; max?: number;
};
export type PlanRequest = { path: PathId; answers: Answers; contact: Answers; context: PublicContext; company: string };
export type Errors = Record<string, string>;

export const STAGES = ["Your trip", "What you need", "Contact", "Review"];
export const SUBMIT_LABELS: Record<PathId, string> = { trip: "Send my trip request", visa: "Request visa review", campaign: "Request campaign availability", tour: "Request tour availability", service: "Request this service", group: "Send our group request", unsure: "Ask Top Nomads to review this" };
export const SUPPORT = ["Research and itinerary", "Visas and documentation", "Flights", "Hotels and stays", "Drivers and transfers", "Guides and experiences", "Reservations", "On-trip support", "Everything above"];
// These are published tours in the original site's content.ts, not new inventory.
export const TOURS = [
  { id: "canopy-and-coast", aliases: ["TOUR-01", "tour-1"], title: "Canopy & Coast", place: "Lagos", duration: "Half day", image: "/images/gpt_curated_tour_01.webp", alt: "A suspended walkway through a forest canopy." },
  { id: "makers-and-markets", aliases: ["TOUR-02", "tour-2"], title: "Makers & Markets", place: "Turkey", duration: "Full day", image: "/images/gpt_curated_tour_02.webp", alt: "Patterned textiles at a market." },
  { id: "canal-and-calm", aliases: ["TOUR-03", "tour-3"], title: "Canal and Calm", place: "Shandong, China", duration: "Full day", image: "/images/gpt_curated_tour_03.webp", alt: "A canal, stone bridge and traditional waterside buildings." },
  { id: "the-rock-road", aliases: ["TOUR-04", "tour-4"], title: "The Rock Road", place: "Abuja & beyond", duration: "3 days", image: "/images/gpt_curated_tour_04.webp", alt: "A road approaching a monumental rock formation." },
] as const;
export const TOUR_CITIES = [
  ["abuja","Abuja","Nigeria","Abuja Heritage & Art Trail"],["lagos","Lagos","Nigeria","Lagos Arts, Food & Coastal Culture"],["accra","Accra","Ghana","Accra Arts & Heritage Trail"],["cape-coast","Cape Coast","Ghana","Cape Coast Heritage & Reflection"],["nairobi","Nairobi","Kenya","Nairobi Culture & Craft Trail"],["mombasa","Mombasa","Kenya","Mombasa Swahili Heritage & Spice Walk"],["arusha","Arusha","Tanzania","Arusha Artisans & Cultural Discovery"],["zanzibar-city","Zanzibar City","Tanzania","Stone Town Stories & Spice Trail"],["marrakech","Marrakech","Morocco","Marrakech Medina & Artisan Trail"],["essaouira","Essaouira","Morocco","Essaouira Coastal Heritage Walk"],["guangzhou","Guangzhou","China","Guangzhou Pearl River & Cultural Discovery"],["shanghai","Shanghai","China","Shanghai Bund & Heritage Trail"],["beijing","Beijing","China","Beijing Imperial Heritage & Great Wall"],
] as const;
export const TOUR_ELSEWHERE = "Another destination / help me choose";
export const CANTON_PHASES = [
  ["Phase 1 · 15–19 April 2027 · Electronics, machinery and vehicles", "15 April 2027 to 19 April 2027"],
  ["Phase 2 · 23–27 April 2027 · Consumer goods, gifts and home products", "23 April 2027 to 27 April 2027"],
  ["Phase 3 · 1–5 May 2027 · Textiles, health and recreation", "1 May 2027 to 5 May 2027"],
] as const;
const VISA_PACKAGE = "Add a complete trip package";
export const VISA_SERVICES = "Select specific travel services";
const VISA_OPTIONS = ["Visa assistance only", VISA_PACKAGE, VISA_SERVICES] as const;
export const CANTON_UNSURE = "Not sure which phase, recommend one";
export const CANTON_SEVERAL = "More than one phase, plan it with the team";
export const CANTON_EXTEND = "Yes, extend my trip";
export function cantonExtensionDates(phase: string) {
  const i = CANTON_PHASES.findIndex(([label]) => label === phase);
  if (i < 0) return [];
  const end = [Date.UTC(2027,3,19), Date.UTC(2027,3,27), Date.UTC(2027,4,5)][i];
  const fmt = new Intl.DateTimeFormat("en-GB", {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  return Array.from({length:14},(_,n)=>fmt.format(new Date(end+(n+1)*86400000)));
}
export const SERVICES = ["Flights", "Hotels and stays", "Drivers and transfers", "Guides and experiences", "Reservations", "On-trip support"] as const;
export const BOOKABLE_CAMPAIGNS = campaigns.filter(campaign => campaign.kind !== "visa" && !campaign.archived).map((campaign) => ({
  id: campaign.slug, title: campaign.title, date: campaign.dateLabel,
  image: campaign.hero.src, alt: campaign.hero.alt,
}));

export function isPath(value: unknown): value is PathId { return PATHS.some((path) => path.id === value); }
export function pathLabel(path: PathId | "") { return PATHS.find((item) => item.id === path)?.label ?? "Not selected"; }
export function textAnswer(answers: Answers, key: string): string { return typeof answers[key] === "string" ? answers[key] as string : ""; }

/** A published package defines its countries; stale/custom draft answers cannot replace them. */
export function campaignAnswers(path: PathId | "", answers: Answers, context: PublicContext = {}): Answers {
  if (path === "visa" && textAnswer(answers, "visaCampaign") === "canton-fair-2027") {
    const phase = CANTON_PHASES.find(([label]) => label === answers.phase);
    const extensionDates = cantonExtensionDates(textAnswer(answers,"phase"));
    const extensionEnd = textAnswer(answers,"extensionEnd");
    const extended = answers.extend === CANTON_EXTEND && extensionDates.includes(extensionEnd);
    return { ...answers, visaScope: textAnswer(answers, "visaScope") || VISA_OPTIONS[0], purpose:"Canton Fair 2027", timing: phase?.[1] ?? "Not decided yet",
      extensionEnd: extended ? extensionEnd : "", extraDays: extended ? String(extensionDates.indexOf(extensionEnd)+1) : "",
      exploration: extended ? textAnswer(answers,"exploration") : "" };
  }
  if (path === "tour") {
    const city = TOUR_CITIES.find(([,name]) => name === answers.tourCity);
    if (city) return { ...answers, destination: [city[2]] };
  }
  if (path === "visa") return { ...answers, visaScope: textAnswer(answers, "visaScope") || VISA_OPTIONS[0] };
  if (path !== "campaign") return answers;
  const campaign = campaigns.find(item => item.title === textAnswer(answers, "campaign"));
  if (!campaign) return answers;
  const requested = textAnswer(answers, "campaignSelection") || (getCampaign(context.campaign ?? "")?.slug === campaign.slug ? context.destination ?? "" : "");
  const selection = campaign.journey.some(card => card.kind === "destination" && card.id === requested) ? requested : "full-journey";
  return { ...answers, timing: campaign.dateLabel, campaignSelection: selection, destination: campaignFormContext(campaign, selection).destinations };
}

/** Names the places the campaign sells ("Zanzibar"), not the country behind them
 * ("Tanzania"). The country list stays in the answers for validation. */
export function destinationLabel(path: PathId | "", answers: Answers, context: PublicContext = {}): string {
  const campaign = path === "campaign" ? campaigns.find(item => item.title === textAnswer(answers, "campaign")) : undefined;
  if (campaign) {
    const selection = textAnswer(campaignAnswers(path, answers, context), "campaignSelection");
    const places = campaign.journey.filter(card => card.kind === "destination" && (selection === "full-journey" || card.id === selection)).map(card => card.title);
    if (places.length) return [...new Set(places)].join(", ");
  }
  return Array.isArray(answers.destination) ? answers.destination.join(", ") : textAnswer(answers, "destination");
}

export function resolveContext(context: PublicContext) {
  const campaign = context.campaign ? BOOKABLE_CAMPAIGNS.find((item) => item.id === getCampaign(context.campaign!)?.slug) : undefined;
  const tour = context.tour ? TOURS.find((item) => item.id === context.tour || item.aliases.some((alias) => alias === context.tour)) : undefined;
  const service = context.service ? SERVICES.find((item) => item.toLowerCase().replaceAll(" ", "-") === context.service) : undefined;
  return {
    campaign, tour, tourCity: TOUR_CITIES.find(([id]) => id === context.tour), service,
    unavailable: Boolean((context.campaign && !campaign && getCampaign(context.campaign)?.kind !== "visa") || (context.tour && !tour && !TOUR_CITIES.some(([id]) => id === context.tour)) || (context.service && !service)),
  };
}

const destination: Field = { id: "destination", label: "Where would you like to go?", type: "countries", required: true, hint: "Select each country you plan to visit." };
const visaPurposes = [
  ...APPLY_PURPOSES.map(item => item.value),
  "Visiting family or friends", "Study", "Work", "Transit", "Medical treatment",
  ...campaigns.filter(item => item.kind === "visa" && item.slug !== "canton-fair-2027").map(item => item.title),
];
const departure: Field = { id: "departure", label: "Where will you be travelling from?", type: "select", options: APPLY_COUNTRIES, required: true };
const timing: Field = { id: "timing", label: "When are you thinking of travelling?", type: "daterange", required: true, hint: "Pick a day, or a start and end day for a range. Tick ‘Not decided yet’ if you are still deciding." };
const count: Field = { id: "travellers", label: "How many people are travelling?", type: "number", required: true, min: 1, max: 10000 };
const notes: Field = { id: "notes", label: "Anything else we should know?", type: "textarea", hint: "Optional. Please do not include passport numbers, medical details or documents." };
const support: Field = { id: "support", label: "What would you like us to handle?", type: "checkboxes", options: SUPPORT, required: true };

function pathFields(path: PathId, stage: number, answers: Answers): Field[] {
  if (stage === 0) switch (path) {
    case "trip": return [destination, departure, timing, { id: "flexibility", label: "How flexible are your dates?", type: "select", required: true, options: ["Fixed dates", "A few days either side", "Flexible", "Not decided yet"] }, count, { id: "purpose", label: "What is bringing you there?", hint: "Optional. A holiday, a visit home, a special occasion or something else." }];
    case "visa": return [{ ...destination, label: "Which country is the visa for?" }, { id: "nationality", label: "What is your passport nationality?", type: "select", options: [...APPLY_COUNTRIES, "Other / not listed", "Stateless"], required: true, hint: "Nationality only. We do not need your passport number or a scan." }, { id: "residence", label: "Which country do you currently live in?", type: "select", options: [...APPLY_COUNTRIES, "Other / not listed"], required: true }, ...(answers.visaCampaign === "canton-fair-2027" ? [
      { id: "phase", label: "What is the purpose of travel? Choose your Canton Fair phase", type: "select" as const, options: [...CANTON_PHASES.map(([label]) => label), CANTON_SEVERAL, CANTON_UNSURE], required: true },
      ...(CANTON_PHASES.some(([label])=>label===answers.phase) ? [
        { id: "timing", label: "Selected fair dates", type: "select" as const, options: [CANTON_PHASES.find(([label]) => label === answers.phase)![1]], required: true, hint:"Exhibition dates are provisional travel dates; final flights confirmed during consultation." },
        { id: "extend", label: "Would you like to explore China after the Canton Fair?", type: "select" as const, options: ["No, fair only", CANTON_EXTEND], required: true },
        ...(answers.extend === CANTON_EXTEND ? [
          { id:"extensionEnd", label:"When would you like to return?", type:"select" as const, options:cantonExtensionDates(textAnswer(answers,"phase")), required:true, hint:"Extend your trip by up to 14 calendar days after the fair. Quoted separately." },
          ...(textAnswer(answers,"extensionEnd") ? [{ id:"exploration",label:"What would you like to explore in China after the fair?",type:"textarea" as const,required:true,hint:"Tell us the cities, culture, food, sightseeing or supplier visits that interest you, or ask us to recommend an itinerary." }] : [])
        ] : [])
      ] : [])
    ] : [{ id: "purpose", label: "What is the purpose of travel?", type: "select" as const, options: visaPurposes, required: true },timing])];
    case "campaign": {
      const selected = BOOKABLE_CAMPAIGNS.find((item) => item.title === answers.campaign);
      return [{ id: "campaign", label: "Which campaign are you interested in?", type: "select", required: true, options: [...BOOKABLE_CAMPAIGNS.map((item) => item.title), "Another campaign / ask the team"] }, ...(selected ? [{ id: "timing", label: "Campaign departure", type: "select" as const, required: true, options: [selected.date], hint: "Availability is confirmed by the team." }] : [{ ...timing, label: "Which campaign or dates would you like us to review?" }]), departure, count];
    }
    case "tour": return [{ id: "tourCity", label: "Which city would you like to explore?", type: "select", options: [...TOUR_CITIES.map(([,city]) => city), TOUR_ELSEWHERE], required: true }, { id: "tourDuration", label: "How long would you like the tour to be?", type: "select", options: ["Half day", "Full day", "Multi-day / help me choose"], required: true }, { id: "tour", label: "Which tour caught your eye?", type: "select", required: true, options: [...TOUR_CITIES.filter(([,city]) => !answers.tourCity || city === answers.tourCity).map(([, , ,title]) => title), ...TOURS.filter((item) => !answers.tourCity || (answers.tourCity === "Lagos" && item.place === "Lagos") || (answers.tourCity === "Abuja" && item.place.startsWith("Abuja")) || item.title === answers.tour).map(item => item.title), "Help me choose / customise a tour"] }, timing, count, { id: "pickup", label: "Where would you like to start?", hint: "Optional. A city, area or hotel name, if known." }];
    case "service": return [{ id: "service", label: "Which service do you need?", type: "select", required: true, options: [...SERVICES] }, destination, { ...timing, label: "What date do you need it?", hint: "Pick a day, or a start and end day. Tick ‘Not decided yet’ if you are still deciding." }, count];
    case "group": return [{ id: "organisation", label: "Organisation or group name", hint: "Optional." }, { id: "purpose", label: "What is the occasion?", required: true }, destination, timing, count];
    case "unsure": return [{ ...destination, required: false }, { ...timing, required: false }, { id: "hopes", label: "What are you hoping to arrange?", type: "textarea", required: true }];
  }
  switch (path) {
    case "trip": return [support, notes];
    case "visa": return [{ id: "visaSupport", label: "Where would you like help?", type: "select", required: true, options: ["Understanding the requirements", "Preparing an application", "Reviewing an existing application", "Not sure yet"] }, { id: "visaScope", label: "Would you like us to help with the rest of your trip?", type: "select", options: VISA_OPTIONS, required: true }, ...(answers.visaScope === VISA_SERVICES ? [{ ...support, options: [...SERVICES, "Something else (tell us below)"] }] : []), notes];
    case "campaign": return [{ ...notes, label: "A question about the campaign?" }];
    case "tour": return [{ ...notes, label: "Any additions or considerations for your tour?" }];
    case "service": {
      const service = textAnswer(answers, "service");
      if (service === "Drivers and transfers") {
        const countries = Array.isArray(answers.destination) ? answers.destination : [];
        const options = TOUR_CITIES.filter(([, , country]) => countries.includes(country)).map(([, city]) => city);
        const hint = "Type an address, hotel or airport. City suggestions appear when available.";
        return [
          { id: "pickup", label: "Pickup location", options, required: true, hint },
          { id: "dropoff", label: "Drop-off location", options, required: true, hint },
          { id: "time", label: "Preferred pickup time", type: "time", required: true },
          notes,
        ];
      }
      if (service === "Hotels and stays") return [
        { id: "checkin", label: "Check-in date", type: "date", required: true },
        { id: "checkout", label: "Check-out date", type: "date", required: true },
        notes,
      ];
      return [{ id: "serviceDetails", label: "Tell us what you need arranged", type: "textarea", required: true }, notes];
    }
    case "group": return [{ ...support, options: ["Group movement and transfers", "Hotels and stays", "Events and activities", "Planning and coordination", "Everything above"] }, { id: "decision", label: "When are you hoping to make a decision?", hint: "Optional. This helps us plan the next conversation." }, notes];
    case "unsure": return [{ id: "help", label: "What would you most like taken off your hands?", type: "textarea", required: true }, notes];
  }
}

/** Founder, 29 Dec 2026: visa-only and tour-only requests are not measured against the trip budget. */
export function isBudgetExempt(path: PathId, answers: Answers): boolean {
  return (path === "visa" && textAnswer(answers, "visaScope") !== VISA_PACKAGE) || path === "tour" || (path === "service" && textAnswer(answers, "service") === "Guides and experiences");
}

/** Keep the existing stages and controls; qualification belongs within What you need. */
export function fieldsFor(path: PathId, stage: number, answers: Answers): Field[] {
  const fields = pathFields(path, stage, answers);
  if (stage !== 1) return fields;
  const first = pathFields(path, 0, answers);
  const fixedCampaign = path === "campaign" && campaigns.some(item => item.title === textAnswer(answers, "campaign"));
  return [
    // The visa add-on choice comes first because it decides whether a budget is needed.
    ...(path === "visa" ? fields.slice(0, -1) : []),
    ...(!fixedCampaign && !(path === "tour" && TOUR_CITIES.some(([, city]) => city === answers.tourCity)) && !first.some((field) => field.id === "destination" && field.required) ? [destination] : []),
    ...(!first.some((field) => field.id === "travellers") ? [count] : []),
    { id: "travellerType", label: "Which profile best describes you?", type: "select", required: true, options: APPLY_TRAVELLER_TYPES.map((item) => item.value) },
    ...(!first.some((field) => field.id === "purpose" && field.required) && answers.visaCampaign !== "canton-fair-2027" ? [{ id: "tripPurpose", label: "Main purpose of your trip", type: "select" as const, required: true, options: APPLY_PURPOSES.map((item) => item.value) }] : []),
    ...(!isBudgetExempt(path, answers) ? [{ id: "budget", label: "Estimated budget per person", type: "budget" as const, required: true, options: APPLY_BUDGETS.map((item) => item.value) }] : []),
    { id: "stayPreference", label: APPLY_STAY_PREFERENCE.label, type: "select", hint: `${APPLY_STAY_PREFERENCE.hint} Optional.`, options: APPLY_STAY_PREFERENCE.options },
    ...(path === "visa" ? fields.slice(-1) : fields),
  ];
}

/* ---- Travel-date answers -------------------------------------------------
   The timing answer is stored as the human-readable string the team reads in
   the enquiry email ("12 March 2027", "12 March 2027 to 19 March 2027" or
   "Not decided yet"), so the review step and email need no special casing.
   These live here, not in the client component, so validation cannot drift. */
export const PLAN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export const TIMING_UNDECIDED = "Not decided yet";

function parseDateWords(text: string): number | null {
  const match = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(text.trim());
  if (!match) return null;
  const month = (PLAN_MONTHS as readonly string[]).indexOf(match[2]);
  if (month < 0) return null;
  const day = Number(match[1]), year = Number(match[3]);
  const date = new Date(year, month, day);
  // Rejects 31 February and friends, which Date would silently roll over.
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return date.getTime();
}

export function isValidTimingAnswer(value: string): boolean {
  if (value === TIMING_UNDECIDED) return true;
  const parts = value.split(" to ");
  if (parts.length > 2) return false;
  const stamps = parts.map(parseDateWords);
  if (stamps.some((stamp) => stamp === null)) return false;
  return stamps.length < 2 || stamps[1]! >= stamps[0]!;
}

export function validateFields(fields: Field[], answers: Answers): Errors {
  const errors: Errors = {};
  for (const field of fields) {
    const value = answers[field.id];
    const empty = Array.isArray(value) ? value.length === 0 : !String(value ?? "").trim();
    if (field.required && empty) errors[field.id] = `Please ${field.type === "daterange" ? "choose your dates" : field.type === "select" || field.type === "checkboxes" ? "choose an option" : "complete this field"}.`;
    if (empty) continue;
    if (field.type === "countries") {
      if (!Array.isArray(value) || value.length > APPLY_COUNTRIES.length || new Set(value).size !== value.length || value.some((country) => !(APPLY_COUNTRIES as readonly string[]).includes(country))) errors[field.id] = "Choose distinct countries from the list.";
    } else if (field.type === "checkboxes") {
      if (!Array.isArray(value) || value.some((item) => !field.options?.includes(item))) errors[field.id] = "Please choose from the available options.";
    } else if (typeof value !== "string") errors[field.id] = "Please check this answer.";
    else if (value.length > (field.type === "textarea" ? 1200 : 200)) errors[field.id] = "Please shorten this answer.";
    else if ((field.type === "select" || field.type === "budget") && field.id !== "departure" && !field.options?.includes(value)) errors[field.id] = "Please choose from the available options.";
    else if (field.type === "daterange" && !isValidTimingAnswer(value)) errors[field.id] = "Please choose your dates.";
    else if (field.type === "date" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) errors[field.id] = "Please enter a valid date.";
    else if (field.type === "time" && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) errors[field.id] = "Please choose a valid time.";
    else if (field.type === "number" && (!/^\d+$/.test(value) || Number(value) < (field.min ?? 1) || Number(value) > (field.max ?? 10000))) errors[field.id] = `Enter a whole number from ${field.min ?? 1} to ${field.max ?? 10000}.`;
  }
  if (fields.some((field) => field.id === "checkout") && textAnswer(answers, "checkout") && textAnswer(answers, "checkin") && textAnswer(answers, "checkout") <= textAnswer(answers, "checkin")) errors.checkout = "Check-out must be after check-in.";
  return errors;
}

export function validateContact(contact: Answers): Errors {
  const errors: Errors = {};
  if (!textAnswer(contact, "name").trim() || textAnswer(contact, "name").length > 120) errors.name = "Please enter your full name (up to 120 characters).";
  const email = textAnswer(contact, "email").trim();
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email) || email.length > 254) errors.email = "Please enter a valid email address.";
  if (!["Email", "WhatsApp", "Phone"].includes(textAnswer(contact, "channel"))) errors.channel = "Please choose how we should reach you.";
  const phone = textAnswer(contact, "phone");
  const digits = phone.replace(/\D/g, "");
  if (["WhatsApp", "Phone"].includes(textAnswer(contact, "channel")) && (!/^\+?[\d\s().-]{7,30}$/.test(phone) || digits.length < 7 || digits.length > 15)) errors.phone = "Please enter a phone number with country code (7 to 15 digits).";
  if (contact.consent !== "yes") errors.consent = "Please allow us to contact you about this request.";
  return errors;
}

export function reviewGroups(request: Pick<PlanRequest, "path" | "answers" | "contact" | "context">, pricing?: CurrencyPricing) {
  const { path, answers, contact, context } = request;
  const fixedCampaign = path === "campaign" && campaigns.some(item => item.title === textAnswer(answers, "campaign"));
  const budgetLabel = (value: string) => {
    const tier = APPLY_BUDGETS.find((item) => item.value === value);
    if (!tier) return value;
    if (!pricing || pricing.usdRate === null) return `${tier.label} USD`;
    const money = (amount: number) => formatPrice(amount, pricing, "USD");
    const range = tier.maxUsd === null ? `Above ${money(tier.minUsd)}` : `${money(tier.minUsd)} to ${money(tier.maxUsd)}`;
    return `${tier.tier}: ${range}`;
  };
  const rows = (fields: Field[]) => fields.flatMap((field) => {
    const value = answers[field.id];
    return value && (Array.isArray(value) ? value.length : value.trim()) ? [{ label: field.label, value: Array.isArray(value) ? value.join(", ") : field.id === "budget" ? budgetLabel(value) : value }] : [];
  });
  return [
    { title: "Your journey", stage: 0, rows: [{ label: "Request", value: pathLabel(path) }, ...(!fixedCampaign ? Object.entries(context).filter(([key, value]) => key !== "type" && value).map(([key, value]) => ({ label: `Arrival context: ${key}`, value: value! })) : []), ...rows(fieldsFor(path, 0, answers)), ...(textAnswer(answers, "extraDays") ? [{ label: "Extra days after the fair", value: textAnswer(answers, "extraDays") }] : []), ...(fixedCampaign && Array.isArray(answers.destination) ? [{ label: "Destination", value: destinationLabel(path, answers, context) }] : [])] },
    { title: "What Top Nomads should handle", stage: 1, rows: rows(fieldsFor(path, 1, answers)) },
    { title: "How we should reach you", stage: 2, rows: [{ label: "Name", value: textAnswer(contact, "name") }, { label: "Email", value: textAnswer(contact, "email") }, { label: "Preferred contact", value: textAnswer(contact, "channel") }, ...(["WhatsApp", "Phone"].includes(textAnswer(contact, "channel")) ? [{ label: "Phone", value: textAnswer(contact, "phone") }] : []), { label: "Permission", value: "Contact about this request only" }] },
  ];
}

export function requestText(request: PlanRequest) {
  const trip = request.path === "campaign" ? campaigns.find((item) => item.title === request.answers.campaign) : undefined;
  const countries = Array.isArray(request.answers.destination) ? request.answers.destination : [];
  const sameCountries = (expected: readonly string[]) => countries.length === expected.length && expected.every((country) => countries.includes(country));
  const selected = trip?.slug === getCampaign(request.context.campaign ?? "")?.slug && request.context.destination && request.context.destination !== "full-journey" ? trip?.journey.find((card) => card.id === request.context.destination && card.kind === "destination") : undefined;
  const only = trip && selected && sameCountries(campaignFormContext(trip, selected.id).destinations) ? selected : undefined;
  const greeting = trip ? `Hello, good day. I want to book the ${trip.title} trip (${trip.dateLabel}).` : "Hello, good day. I would like to plan a trip with Top Nomads.";
  const preference = only ? `I want ${only.title} only, not the full package. Please confirm a separate quote and suitable dates.` : trip ? sameCountries(trip.countries ?? []) ? "I am asking about the full journey." : "My selected countries are listed below. Please confirm a separate quote and suitable dates." : request.context.interest ?? "";
  return [greeting, preference, "", ...reviewGroups(request).flatMap((group) => [group.title, ...group.rows.map((row) => `${row.label}: ${row.value}`), ""]), "Please review my request and let me know the next step."].join("\n");
}
