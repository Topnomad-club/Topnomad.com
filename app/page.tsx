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

// Show the hero immediately, without a full-screen boot cover.
export default function Home() {
  return (
    <>
    <JsonLd data={websiteJsonLd} />
    <main className="gpt-home-main">
      <MobileViewport />
      <HeroAfricaExperience />
      <CampaignSpotlightsSection />
      <JourneyToursExperience />
      <HumanReasonsSection />
      <HowTopNomadWorksSection />
      <StandardRecognitionSection />
      <FAQSection />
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
