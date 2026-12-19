// Service scope comes from the existing Plan My Trip branches and support choices.
// Keyword research guides the labels. It does not establish volume or a ranking.
export const travelServices = [
  {
    slug: "travel-concierge", title: "Travel concierge and custom trip planning",
    description: "Plan a complete journey with Top Nomads. One team coordinates the itinerary, flights, stays, documentation and support around your plans.",
    answer: "Top Nomads is a tourism concierge for travellers who want their journey coordinated by one team. Start with your destination, dates and priorities. We bring the research, travel arrangements and support together in a plan for you to review.",
    type: "trip", image: "/images/gpt_hero_environment.webp",
    includes: ["Research and an itinerary around your dates, group and preferences.", "Coordination of the flights, stays, documentation and local services you request.", "A clear quote and a point of contact for the journey."],
    prepare: "Share your destination countries, departure country, travel window, group size and budget. If the destination is still open, tell us what you want from the trip.",
    question: "Can I request a whole trip or just one service?",
    response: "Both are available. Choose a complete trip for joined-up planning, or request a flight, stay, transfer or other travel service on its own.",
  },
  {
    slug: "visa-assistance", title: "Visa application assistance",
    description: "Ask Top Nomads for visa and documentation support based on your passport nationality, country of residence, destination and reason for travel.",
    answer: "Top Nomads helps travellers understand and prepare the visa and documentation part of a journey. The appropriate application depends on your nationality, where you live, your destination and your purpose of travel. Visa decisions and processing timelines rest with the relevant authorities.",
    type: "visa", image: "/images/gpt_between_flight_desktop.webp",
    includes: ["A review of your destination and purpose of travel.", "Guidance on the requirements and preparation of your application.", "Support for a first application or review of an existing application."],
    prepare: "Tell us your passport nationality, country of residence, destination and proposed dates. The initial enquiry does not need a passport scan or passport number.",
    question: "Do the China visa prices include a full trip?",
    response: "The published China service prices cover visa services only. Flights, stays and full concierge planning require a separate trip enquiry.",
  },
  {
    slug: "flight-booking", title: "Flight booking and travel coordination",
    description: "Request flight booking support from Top Nomads for your route, dates and travellers, as a single service or part of a complete trip.",
    answer: "Top Nomads arranges flights around your requested route and travel dates. You can request flights on their own or ask us to coordinate them with visas, accommodation and the rest of your itinerary. The team confirms the options and quote with you.",
    type: "service", service: "flights", image: "/images/gpt_between_flight_desktop.webp",
    includes: ["Flight arrangements for your departure and destination.", "Planning around your travel window and the rest of the journey.", "A review of the requested service before a quote is confirmed."],
    prepare: "Include the cities or airports, departure and return dates, number of travellers and any flexibility. Tell us about onward travel that needs to fit the same plan.",
    question: "Is the enquiry an instant ticket purchase?",
    response: "It is a request for the team to review your needs. The form does not issue a ticket, take payment or confirm a booking.",
  },
  {
    slug: "hotel-booking", title: "Hotel booking and accommodation planning",
    description: "Find a stay that fits your trip. Request hotel and accommodation arrangements from Top Nomads with your dates, destination and preferences.",
    answer: "Top Nomads helps arrange accommodation around your location, dates and preferred way of travelling. Share whether you usually choose a hotel, holiday rental, villa or private resort, alongside your budget and group needs, so the team can review the right options.",
    type: "service", service: "hotels-and-stays", image: "/images/gpt_there_traveller_desktop.webp",
    includes: ["Accommodation planning around the location and dates you provide.", "Consideration of your stay preferences and the people travelling.", "Coordination with your wider trip when you request it."],
    prepare: "Share your destination, check-in and check-out dates, number of people and preferred accommodation. Add location requirements that affect the rest of your plans.",
    question: "Can I arrange accommodation without booking a full package?",
    response: "Yes. Select Hotels and stays in Plan My Trip to request accommodation as a standalone service.",
  },
  {
    slug: "airport-transfers", title: "Airport transfers, drivers and local transport",
    description: "Request a driver or transfer through Top Nomads. Share pickup, drop-off, dates and group size for a transport arrangement around your trip.",
    answer: "Top Nomads coordinates drivers and transfers for travellers who need their ground movement arranged. Airport pickups, hotel transfers and movement between planned stops can be discussed with the team. The route and service are quoted against the details of your request.",
    type: "service", service: "drivers-and-transfers", image: "/images/gpt_curated_tour_04.webp",
    includes: ["Pickup and drop-off arrangements for the route you specify.", "Transport planning around the number of travellers and requested timing.", "Coordination with stays and activities when part of a complete journey."],
    prepare: "Provide the pickup location, drop-off location, travel date, pickup time and passenger count. Mention luggage or other needs that affect the vehicle request.",
    question: "Are transfers included in every advertised trip?",
    response: "Check the inclusions on the individual campaign page and confirm them with the team. A separate transfer enquiry receives its own quote.",
  },
  {
    slug: "private-tours", title: "Curated tours, guides and local experiences",
    description: "Explore curated tours or request a guide and local experiences through Top Nomads, with plans shaped around your interests and available time.",
    answer: "Top Nomads offers curated tours and helps arrange guides and experiences for a journey. You can choose an existing tour or describe the places, interests and pace you have in mind. The team checks the request and confirms the route, timing and quote.",
    type: "service", service: "guides-and-experiences", image: "/images/gpt_curated_tour_01.webp",
    includes: ["Guides and local experiences around your interests.", "A tour request based on your dates and group size.", "Coordination with the wider journey if required."],
    prepare: "Tell us where you will be, how much time you have, who is coming and what interests you. Include the tour name if you already have one in mind.",
    question: "Can I adapt a tour to my group?",
    response: "Ask the team to review the additions or changes you want. The final route, availability and quote are confirmed for your request.",
  },
  {
    slug: "group-travel", title: "Group travel and event journey planning",
    description: "Coordinate a shared trip or event journey with Top Nomads. Request help with group movement, accommodation, activities and planning.",
    answer: "Top Nomads plans journeys around the people travelling together. For group and event enquiries, the team reviews the occasion, destination, numbers and timing, then coordinates the accommodation, movement, activities and planning you ask us to handle.",
    type: "group", image: "/images/gpt_blog_delegate_day.png",
    includes: ["A shared plan around your occasion and group size.", "Coordination of group movement, stays and activities.", "A quote based on the services and travel window you provide."],
    prepare: "Share the occasion, group size, destinations, dates and budget. An organisation name and expected decision date help the team plan the conversation.",
    question: "Is group planning the same as joining a campaign trip?",
    response: "A current campaign has its own advertised route, window and price. A group enquiry is built around your group's requested journey and needs a separate quote.",
  },
  {
    slug: "reservations", title: "Travel reservations and itinerary arrangements",
    description: "Ask Top Nomads to arrange reservations around your trip. Share the location, dates and details of what you would like organised.",
    answer: "Top Nomads helps with reservations as a single travel service or part of your itinerary. Tell us what you want arranged, where and when. The team reviews the request and confirms the available options and costs before you proceed.",
    type: "service", service: "reservations", image: "/images/gpt_there_traveller_desktop.webp",
    includes: ["A review of the reservation you want arranged.", "Coordination with your dates, location and group size.", "Confirmation of options and a quote for your request."],
    prepare: "Name the reservation or experience, destination, date, preferred time and number of people. Add any flexibility that would help the team assess options.",
    question: "Does submitting a request confirm my reservation?",
    response: "No. It starts a conversation with the team. Availability, terms and costs are confirmed before a reservation is treated as booked.",
  },
  {
    slug: "on-trip-support", title: "On-trip travel support",
    description: "Plan for a reachable point of contact while you travel. Discuss on-trip coordination, changes and support with Top Nomads before departure.",
    answer: "Top Nomads stays reachable while you travel and helps coordinate the details of your journey. Discuss the support you need when planning the trip, including changes or local arrangements you want a team to help manage.",
    type: "service", service: "on-trip-support", image: "/images/gpt_step_03_support_desktop.webp",
    includes: ["A point of contact for the journey you arrange with us.", "Coordination when requested arrangements or plans change.", "Support needs considered alongside your itinerary."],
    prepare: "Tell us where you are travelling, the dates and which arrangements you want supported. For an existing enquiry, include the reference so the team can find the context.",
    question: "Can I discuss support before I decide on a complete itinerary?",
    response: "Yes. Use Plan My Trip to describe what you need help with. The team can review the support request and the remaining travel plans together.",
  },
] as const;

export type TravelService = typeof travelServices[number];
export function serviceHref(service: TravelService) {
  const params = new URLSearchParams({ type: service.type, interest: service.title });
  if ("service" in service) params.set("service", service.service);
  return `/plan?${params}`;
}
