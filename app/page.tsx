import { getCurrencyPricing } from "@/data/gpt_currencyServer";
import MobileViewport from "@/components/gpt_MobileViewport";
import HeroAfricaExperience from "@/components/gpt_HeroAfricaExperience";
import HowTopNomadWorksSection from "@/components/gpt_HowTopNomadWorksSection";
import HumanReasonsSection from "@/components/gpt_HumanReasonsSection";
import JourneyToursExperience from "@/components/gpt_JourneyToursExperience";
import CampaignSpotlightsSection from "@/components/gpt_CampaignSpotlightsSection";
import StandardRecognitionSection from "@/components/gpt_StandardRecognitionSection";
import FAQSection from "@/components/gpt_FAQSection";
import ClosingInvitationSection from "@/components/gpt_ClosingInvitationSection";
import SiteFooter from "@/components/gpt_SiteFooter";
import ChapterPauses from "@/components/gpt_ChapterPauses";
import BlogSection from "@/components/gpt_BlogSection";
import SectionHandoffs from "@/components/gpt_SectionHandoffs";
import HomeScrollRestoration from "@/components/gpt_HomeScrollRestoration";
import { JsonLd } from "@/components/gpt_seo/gpt_JsonLd";
import { homeShareImage, pageMetadata, websiteJsonLd } from "@/data/gpt_seo";

export const metadata = pageMetadata("/", "Travel Concierge & Curated Trips | Top Nomads",
  "Top Nomads plans travel from Africa to the world. Explore curated trips or get help with visas, flights, stays and on-trip support.", homeShareImage);

// Run at document parse time, before the hero can paint. Client navigation
// already has its own cover, and the static page stays readable without JS.
const homeIntro = `
(() => {
  const boot = document.currentScript;
  const navigation = performance.getEntriesByType("navigation")[0];
  if (!boot || location.pathname !== "/" || (location.hash && location.hash !== "#top") ||
      navigation?.type === "back_forward" || matchMedia("(prefers-reduced-motion: reduce)").matches ||
      scrollY > innerHeight) return;
  try {
    if (sessionStorage.getItem("gpt-home-scroll-y") !== null) return;
    if (navigation?.type === "reload") {
      const saved = JSON.parse(sessionStorage.getItem("gpt-home-reload-position") || "null");
      if (saved?.width === innerWidth && Number.isFinite(saved.y) && saved.y > innerHeight) return;
    }
  } catch { /* Storage is optional. */ }
  boot.dataset.gptHomeIntro = String(performance.now());
  setTimeout(() => { delete boot.dataset.gptHomeIntro; }, 2300);
})();
`;

export default async function Home() {
  const pricing = await getCurrencyPricing();
  return (
    <>
    <JsonLd data={websiteJsonLd} />
    <script id="gpt-home-intro" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: homeIntro }} />
    <main className="gpt-home-main">
      <MobileViewport />
      <HeroAfricaExperience />
      <CampaignSpotlightsSection />
      <JourneyToursExperience />
      <HumanReasonsSection />
      <HowTopNomadWorksSection />
      <StandardRecognitionSection />
      <FAQSection pricing={pricing} />
      <BlogSection />
      <ClosingInvitationSection />
      <ChapterPauses />
      <SectionHandoffs />
      <HomeScrollRestoration />
    </main>
    <SiteFooter />
    </>
  );
}
