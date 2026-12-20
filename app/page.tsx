import { Hero } from "@/components/hero/Hero";
import { Offer } from "@/components/offer/Offer";
import { Benefits } from "@/components/benefits/Benefits";
import { Partners } from "@/components/partners/Partners";
import { Story } from "@/components/story/Story";
import { EditorialStatement } from "@/components/editorial-statement/EditorialStatement";
import { Closing } from "@/components/closing/Closing";
import { Footer } from "@/components/footer/Footer";
import { HeroTakeover } from "@/components/hero/HeroTakeover";
import { Nav } from "@/components/navigation/Nav";

// 23 November: preserve the opening through Story, then only the invitation and footer.
// Trips has its own /campaigns page. Unmounted chapter source remains available.
export default function Home() {
  return (
    <>
      <Nav />
      <HeroTakeover hero={<Hero />}>
        <Offer />
        <Benefits />
        <Partners />
        <EditorialStatement />
        <Story />
      </HeroTakeover>
      <Closing />
      <Footer />
    </>
  );
}
