// Exact journal previews from topnomad-site/lib/content.ts. There are no
// published article routes or dates in that source, so neither is invented here.
export const gptBlogPosts = [
  {
    id: "JOURNAL-01",
    category: "Lagos",
    kind: "Guide",
    title: "A weekend in Lagos, for people who hate wasting a weekend",
    body: "Two days, planned tightly enough to see the city properly and loosely enough that it still feels like a weekend.",
    image: "/images/gpt_blog_lagos.png",
    alt: "A Lagos street seen from a moving car in early evening light.",
  },
  {
    id: "JOURNAL-02",
    category: "Diaspora",
    kind: "Essay",
    title: "Coming home: what to expect on your first trip back",
    body: "The parts nobody warns you about, and the ones that make the whole thing worth arranging in the first place.",
    image: "/images/gpt_blog_homecoming.png",
    alt: "An arrivals hall, someone being met and embraced.",
  },
  {
    id: "JOURNAL-03",
    category: "Organisers",
    kind: "Checklist",
    title: "Planning a delegate leisure day that people actually enjoy",
    body: "What to lock a month out, what to leave open, and the one thing that quietly decides whether the day works.",
    image: "/images/gpt_blog_delegate_day.png",
    alt: "A small group leaving a conference venue in the morning.",
  },
] as const;
