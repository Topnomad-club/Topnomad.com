import { CompactNavMenu } from "../gpt_PersistentNavigation";
import Image from "next/image";
import { mobileCampaignImages } from "@/data/gpt_mobileCampaignImages";
import TransitionLink from "../gpt_TransitionLink";
import Footer from "../gpt_SiteFooter";
import CampaignGlyph from "../gpt_CampaignGlyph";
import { CHINA_OFFERS, chinaEnquiryHref } from "@/data/gpt_chinaOffers";
import { REFUND_TEXT } from "./gpt_salesCampaigns";
import { CampaignBackLink } from "./gpt_CampaignBackLink";
import { CampaignMotion } from "./gpt_CampaignMotion";
import campaign from "./gpt_CampaignSalesPage.module.css";
import styles from "./gpt_ChinaCampaignPage.module.css";

const purposes = [
  { title: "Travel", offers: [0, 1, 2], surface: campaign.savanna },
] as const;

const reasons = [
  ["Trusted expertise", "Support for travel and business in China."],
  ["Personalised guidance", "A dedicated team from application to departure."],
  ["Efficient process", "Clear steps from enquiry to departure."],
  ["Value for money", "Transparent inclusions so you know what the fee covers."],
  ["Ongoing support", "Support before, during and after your trip."],
] as const;

export default function ChinaCampaignPage({ image }: { image: string }) {
  return <>
    <CampaignMotion>
      <main className={`${campaign.page} ${styles.page}`}>
        <section className={styles.hero} aria-labelledby="gpt-china-title">
          <nav className={campaign.campaignNavigation} aria-label="Campaign navigation" data-gpt-nav-access>
            <TransitionLink className={campaign.campaignBrand} href="/" aria-label="Top Nomads home">
              <Image src="/brand/gpt_logo_h_color.png" width={220} height={90} alt="Top Nomads" />
            </TransitionLink>
            <CampaignBackLink slug="china" /><CompactNavMenu/>
          </nav>
          <div className={styles.heroMedia}>
            <picture>
              <source media="(max-width: 767px)" srcSet={mobileCampaignImages.china.hero} sizes="100vw" />
              <Image src={image} alt="University campus beside a pond in China; destination illustration, not a partner campus" fill loading="eager" fetchPriority="high" sizes="(max-width: 767px) 100vw, 70vw" className={styles.heroImage} data-campaign-photo-settle />
            </picture>
          </div>
          <div className={styles.heroCopy}>
            <h1 id="gpt-china-title">China.</h1>
            <p className={styles.promise}>Your next move starts here.</p>
            <p className={styles.introduction}>Meet new suppliers. Discover new markets. Explore extraordinary cities. Whatever takes you to China, we help you navigate the journey.</p>
            <div className={styles.heroActions}>
              <a className={campaign.bookingButton} href="#gpt-china-services">Explore services <span className={styles.down}><CampaignGlyph name="arrow" /></span></a>
            </div>
          </div>
        </section>

        <section className={styles.services} id="gpt-china-services" aria-labelledby="gpt-china-services-heading">
          <header className={styles.chapterHeading}>
            <h2 id="gpt-china-services-heading">What takes you to China?</h2>
            <p>The prices below cover visa services only.</p>
            <p>For flights, stays and full concierge planning, tell us about your journey.</p>
            <TransitionLink id="gpt-china-full-concierge" className={campaign.bookingButton} href="/plan?type=trip&dest=China&interest=Full+China+concierge">Plan My Trip <CampaignGlyph name="arrow" /></TransitionLink>
          </header>
          <div className={styles.serviceDeck}>
            {purposes.map(({ title, offers, surface }) => (
              <section className={`${styles.purpose} ${surface}`} key={title} aria-labelledby={`gpt-china-purpose-${title}`}>
                <h3 id={`gpt-china-purpose-${title}`}>{title}</h3>
                <ul>
                  {offers.map(index => {
                    const { title: offer, summary, price } = CHINA_OFFERS[index];
                    return <li key={offer}>
                      <h4>{offer}</h4>
                      <p>{summary}</p>
                      <div className={styles.offerAction}>
                        <strong>₦{price.toLocaleString("en-NG")}</strong>
                        <TransitionLink className={styles.enquire} id={`gpt-china-service-${index + 1}`} href={chinaEnquiryHref(offer)} aria-label={`Enquire about ${offer}`}>Enquire <CampaignGlyph name="arrow" /></TransitionLink>
                      </div>
                    </li>;
                  })}
                </ul>
              </section>
            ))}
          </div>
          <div className={styles.expedited}>
            <h3>Travelling sooner?</h3>
            <p>Expedited service support is available at an additional 50%, subject to availability.</p>
          </div>
        </section>

        <section className={styles.reasons} aria-labelledby="gpt-china-reasons-heading">
          <h2 id="gpt-china-reasons-heading">Why travel with Top Nomads?</h2>
          <dl>{reasons.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl>
        </section>

        <section className={styles.closing} aria-labelledby="gpt-china-closing-heading">
          <div>
            <h2 id="gpt-china-closing-heading">Let’s plan your China journey.</h2>
            <p>Visa application support. Approval and processing timelines rest with the relevant authorities. Confirm service inclusions before payment.</p>
            <p>For trip bookings: {REFUND_TEXT}</p>
          </div>
          <TransitionLink className={campaign.bookingButton} id="gpt-china-enquiry" href={chinaEnquiryHref("General enquiry")}>Plan my China journey <CampaignGlyph name="arrow" /></TransitionLink>
        </section>
      </main>
    </CampaignMotion>
    <Footer homePage={false} />
  </>;
}
