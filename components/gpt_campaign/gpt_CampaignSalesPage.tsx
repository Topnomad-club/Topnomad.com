import Image from "next/image";
import {
  campaignBalanceLabel,
  campaignDeposit,
  applyUrl,
  campaignInterest,
  type Campaign,
} from "@/lib/gpt_campaigns";
import { CampaignIcon } from "./gpt_CampaignIcons";
import { CampaignMotion } from "./gpt_CampaignMotion";
import { CampaignRequest } from "./gpt_CampaignRequest";
import { CampaignBackLink } from "./gpt_CampaignBackLink";
import { Footer } from "@/components/footer/Footer";
import { TransitionLink } from "@/components/page-transition/TransitionLink";
import styles from "./gpt_CampaignSalesPage.module.css";
import { Money } from "@/components/gpt_currency/gpt_Currency";

function BookingLink({ campaign }: { campaign: Campaign }) {
  return (
    <a className={styles.bookingButton} href={applyUrl(campaignInterest(campaign))}>
      <span>{campaign.archived ? "Ask about new departures" : "Discuss the trip"}</span>
    </a>
  );
}

function PaymentTerms({ campaign }: { campaign: Campaign }) {
  const deposit = campaignDeposit(campaign);
  return <>
    {deposit !== null && <p>{campaign.depositPercent}% deposit: <Money amount={deposit} /></p>}
    {campaign.balanceDate && <p>{deposit === null ? "Full payment by" : "Balance by"} <time dateTime={campaign.balanceDate}>{campaignBalanceLabel(campaign)}</time></p>}
    {campaign.refundNote && <p>{campaign.refundNote}</p>}
    {deposit === null && !campaign.balanceDate && <p>Travel dates, inclusions and payment terms confirmed with our team.</p>}
  </>;
}

function CampaignOffer({ campaign }: { campaign: Campaign }) {
  const destinations = campaign.journey.filter((card) => card.kind === "destination");
  return (
    <div className={styles.offer} data-campaign-rise aria-label="Trip price and booking">
      <div className={styles.offerDestinations}>
        <span className={styles.offerTotal}>{campaign.days} days.</span>
        {destinations.map((destination) => (
          <div className={styles.offerDestination} key={destination.id}>
            <p><strong>{destination.title}</strong><span>{destination.days} {destination.days === 1 ? "day" : "days"}</span></p>
            <span className={styles.offerDestinationDescription}>{destination.description}</span>
          </div>
        ))}
      </div>
      <div className={styles.offerPrice}>
        <p className={styles.price}><strong><Money amount={campaign.price} /></strong><span>per person</span></p>
        <div className={styles.paymentTerms}>
          <PaymentTerms campaign={campaign} />
        </div>
      </div>
      <div className={styles.offerAction}>
        <BookingLink campaign={campaign} />
        {destinations.length > 0 && <a className={styles.destinationLink} href="#gpt-campaign-your-way">Prefer one destination?</a>}
      </div>
    </div>
  );
}

function HandledDiagram({ campaign }: { campaign: Campaign }) {
  return (
    <div className={styles.diagram}>
      <ul className={styles.serviceTiles} aria-label={campaign.inclusionsConfirmed ? "Included travel coordination" : "Travel coordination to discuss with our team"}>
        {campaign.services.map((service) => (
          <li className={styles.serviceTile} key={service.id}>
            <CampaignIcon name={service.id} /><span>{service.label}</span>
          </li>
        ))}
      </ul>
      <svg className={styles.desktopConnectors} viewBox="0 0 1000 150" fill="none" aria-hidden="true" focusable="false">
        <defs><marker id="gpt-desktop-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="m1 1 7 4-7 4" fill="none" stroke="currentColor" strokeWidth="1.25" /></marker></defs>
        <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" markerEnd="url(#gpt-desktop-arrow)">
          <path d="M90 10C90 92 205 103 350 139" /><path d="M295 4C295 67 348 111 419 137" />
          <path d="M500 4C486 50 486 91 500 135" /><path d="M705 4C705 67 652 111 581 137" /><path d="M910 10C910 92 795 103 650 139" />
        </g>
      </svg>
      <svg className={styles.mobileConnectors} viewBox="0 0 360 330" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><marker id="gpt-mobile-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="m1 1 7 4-7 4" fill="none" stroke="currentColor" strokeWidth="1.25" /></marker></defs>
        <g stroke="currentColor" strokeWidth="1.4" markerEnd="url(#gpt-mobile-arrow)">
          <path d="M48 110C4 146 14 249 108 285" /><path d="M180 110C168 166 168 231 180 281" /><path d="M312 110C356 146 346 249 252 285" />
          <path d="M116 227C114 253 130 272 149 283" /><path d="M244 227C246 253 230 272 211 283" />
        </g>
      </svg>
      <p className={styles.diagramResult}>A coordinated {campaign.days}-day trip<br />with Top Nomads</p>
    </div>
  );
}

export function CampaignSalesPage({ campaign }: { campaign: Campaign }) {
  return (
    <>
    <CampaignMotion>
      <main className={styles.page} id="gpt-campaign-main">
        <section className={styles.hero} aria-labelledby="gpt-campaign-title" data-campaign-hero data-current-package={campaign.dateNote ? "true" : undefined}>
          <nav className={styles.campaignNavigation} aria-label="Campaign navigation">
            <TransitionLink className={styles.campaignBrand} id="gpt-campaign-brand-link" href="/" aria-label="Top Nomads home">
              <Image src="/brand/logo-h-color.png" alt="Top Nomads" width={220} height={90} />
            </TransitionLink>
            <CampaignBackLink slug={campaign.slug} />
          </nav>
          <div className={styles.heroScene} data-campaign-hero-scene>
          <div className={styles.heroMedia} data-campaign-hero-media>
            <Image src={campaign.hero.src} alt={campaign.hero.alt} fill preload sizes="(max-width: 767px) 960px, 100vw" quality={86} className={styles.heroImage} data-campaign-hero-image />
          </div>
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle} id="gpt-campaign-title" tabIndex={-1} aria-label={campaign.title} data-campaign-title>
              {campaign.titleLines.map((line, index) => <span className={styles.titleLine} key={line}>{index > 0 ? " " : ""}{line}</span>)}
            </h1>
            <p className={styles.dateLabel} data-campaign-copy>{campaign.dateLabel}</p>
            <p className={styles.heroPromise} data-campaign-copy>{campaign.promise}</p>
            <p className={styles.heroIntroduction} data-campaign-copy>{campaign.introduction}</p>
          </div>
          <CampaignOffer campaign={campaign} />
          </div>
        </section>

        <section className={styles.journey} aria-labelledby="gpt-journey-heading" data-campaign-deck>
          <div className={styles.chapterHeading}>
            <h2 id="gpt-journey-heading" data-campaign-display>The {campaign.days}-day journey</h2>
            <p data-campaign-copy>{campaign.journeyIntroduction}</p>
          </div>
          <div className={styles.deckStage} data-campaign-stage>
            <div className={styles.deckSurface} data-campaign-deck-surface>
            <ol className={styles.deckList}>
              {campaign.journey.map((card, index) => (
                <li key={card.id} className={`${styles.journeyCard} ${styles[card.surface]}`} data-campaign-card>
                  <div className={styles.cardHeader}><span>({index + 1})</span><span>{card.title} · {card.days} {card.days === 1 ? "day" : "days"}</span></div>
                  <h3 className={styles.cardTitle}>{card.title}<span>{card.days} {card.days === 1 ? "day" : "days"}</span></h3>
                  <p className={styles.cardCopy}>{card.description}</p>
                  {card.image ? (
                    <div className={styles.cardMedia}>
                      <Image src={card.image.src} alt={card.image.alt} fill sizes="(max-width: 767px) 42vw, 36vw" quality={82} style={{ objectPosition: card.image.position }} />
                    </div>
                  ) : (
                    <div className={styles.cardSummary}><span>{campaign.days}</span><p>days.<br />One considered journey.</p></div>
                  )}
                </li>
              ))}
            </ol>
            </div>
          </div>
        </section>

        <CampaignRequest campaign={campaign} />

        <section className={styles.handled} aria-labelledby="gpt-handled-heading" data-campaign-handled>
          <div className={styles.handledContent}>
            <h2 id="gpt-handled-heading" data-campaign-display>The details, handled</h2>
            <p className={styles.handledLead} data-campaign-copy>{campaign.handledLead}</p>
            <p className={styles.handledDescription} data-campaign-copy>{campaign.handledDescription}</p>
          </div>
          <div data-campaign-diagram><HandledDiagram campaign={campaign} /></div>
          <div className={styles.closingAction} data-campaign-rise>
            <BookingLink campaign={campaign} />
            <div className={styles.closingTerms}>
              <PaymentTerms campaign={campaign} />
            </div>
          </div>
        </section>

        <section className={styles.customTrip} aria-labelledby="gpt-campaign-custom-heading">
          <div>
            <h2 id="gpt-campaign-custom-heading" data-campaign-display>Not what you had in mind?</h2>
            <p>Different destinations, dates or pace. Tell us what you are looking for and we will help you plan a trip around you.</p>
          </div>
          <div className={styles.customAction}>
            <a className={styles.bookingButton} href="/apply">
              <span>Plan your trip</span>
            </a>
            <p>A short form, then a quote for your trip.</p>
          </div>
        </section>
      </main>
    </CampaignMotion>
    <Footer />
    </>
  );
}
