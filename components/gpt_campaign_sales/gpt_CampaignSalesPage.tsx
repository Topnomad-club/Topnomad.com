import Image from "next/image";
import type { CSSProperties } from "react";
import {
  campaignBalanceLabel,
  campaignDeposit,
  applyUrl,
  campaignInterest,
  campaignDuration,
  destinationDuration,
  type Campaign,
} from "./gpt_salesCampaigns";
import { CampaignIcon } from "./gpt_CampaignIcons";
import { CampaignMotion } from "./gpt_CampaignMotion";
import { CampaignRequest } from "./gpt_CampaignRequest";
import { CampaignBackLink } from "./gpt_CampaignBackLink";
import Footer from "../gpt_SiteFooter";
import TransitionLink from "../gpt_TransitionLink";
import styles from "./gpt_CampaignSalesPage.module.css";
import { Money } from "@/components/gpt_currency/gpt_Currency";

function BookingLink({ campaign, source }: { campaign: Campaign; source: "offer" | "closing" }) {
  return (
    <a id={`gpt-sales-request-${source}-${campaign.slug}`} className={styles.bookingButton} href={applyUrl(campaignInterest(campaign), campaign)}>
      <span>{campaign.archived ? "Ask about new departures" : "Discuss the trip"}</span>
    </a>
  );
}

function PaymentTerms({ campaign }: { campaign: Campaign }) {
  const deposit = campaignDeposit(campaign);
  return <>
    {deposit !== null && <p>{campaign.depositPercent}% deposit: <Money amount={deposit} /></p>}
    {campaign.paymentNote && <p>{campaign.paymentNote}</p>}
    {campaign.firstPaymentDate && <p>First instalment by <time dateTime={campaign.firstPaymentDate}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(campaign.firstPaymentDate + "T12:00:00Z"))}</time></p>}
    {campaign.balanceDate && <p>{deposit === null && !campaign.firstPaymentDate ? "Full payment by" : "Balance by"} <time dateTime={campaign.balanceDate}>{campaignBalanceLabel(campaign)}</time></p>}
    {campaign.refundNote && <p>{campaign.refundNote}</p>}
    {campaign.instalmentsAvailable && !campaign.paymentNote && <p>Instalments available.</p>}
    {deposit === null && !campaign.balanceDate && !campaign.paymentNote && <p>{campaign.dateNote ?? "Travel dates, inclusions and payment terms confirmed with our team."}</p>}
  </>;
}

function CampaignOffer({ campaign }: { campaign: Campaign }) {
  const destinations = campaign.journey.filter((card) => card.kind === "destination");
  return (
    <div className={styles.offer} data-campaign-rise aria-label="Trip price and booking">
      <div className={styles.offerDestinations}>
        <span className={styles.offerTotal}>{campaignDuration(campaign)}</span>
        {destinations.map((destination) => (
          <div className={styles.offerDestination} key={destination.id}>
            <p><strong>{destination.title}</strong><span>{destinationDuration(destination)}</span></p>
            <span className={styles.offerDestinationDescription}>{destination.description}</span>
          </div>
        ))}
      </div>
      <div className={styles.offerPrice}>
        <p className={styles.price}>{campaign.priceFrom && <span>From</span>}<strong><Money amount={campaign.price} base={campaign.baseCurrency ?? "NGN"} /></strong><span>{campaign.kind === "visa" ? "visa assistance" : campaign.priceBasis ?? "per person"}</span></p>
        <div className={styles.paymentTerms}>
          <PaymentTerms campaign={campaign} />
        </div>
      </div>
      <div className={styles.offerAction}>
        <BookingLink campaign={campaign} source="offer" />
        {!campaign.archived && <TransitionLink id={`gpt-sales-gallery-${campaign.slug}`} className={styles.destinationLink} href={`/campaigns/${campaign.slug}/gallery`}>Explore gallery</TransitionLink>}
        {destinations.length > 1 && <a className={styles.destinationLink} href="#gpt-campaign-your-way">Prefer one destination?</a>}
      </div>
      <p className={styles.offerNotice}>Visa decisions rest with each embassy. Top Nomads does not guarantee visa approval.{campaign.disclaimer && <> {campaign.disclaimer}</>}</p>
    </div>
  );
}

function HandledDiagram({ campaign }: { campaign: Campaign }) {
  const count = campaign.services.length;
  const mobilePaths = count === 1 ? ["M180 110C180 175 180 230 180 285"] : count === 4 ? [
    "M90 110C4 150 14 249 110 285", "M270 110C356 150 346 249 250 285",
    "M90 227C90 255 120 275 148 283", "M270 227C270 255 240 275 212 283",
  ] : [
    "M48 110C4 146 14 249 108 285", "M180 110C168 166 168 231 180 281", "M312 110C356 146 346 249 252 285",
    "M116 227C114 253 130 272 149 283", "M244 227C246 253 230 272 211 283",
  ];
  return (
    <div className={styles.diagram} data-service-count={count} style={{ "--service-count": count } as CSSProperties}>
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
          {campaign.services.map((service, index) => {
            const start = (index + .5) * 1000 / count;
            const end = count === 1 ? 500 : 350 + index * 300 / (count - 1);
            return <path key={service.id} data-campaign-connector="desktop" d={`M${start} 8C${start} 82 ${end + (start - end) * .25} 109 ${end} 139`} />;
          })}
        </g>
      </svg>
      <svg className={styles.mobileConnectors} viewBox="0 0 360 330" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><marker id="gpt-mobile-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="m1 1 7 4-7 4" fill="none" stroke="currentColor" strokeWidth="1.25" /></marker></defs>
        <g stroke="currentColor" strokeWidth="1.4" markerEnd="url(#gpt-mobile-arrow)">
          {campaign.services.map((service, index) => <path key={service.id} data-campaign-connector="mobile" d={mobilePaths[index]} />)}
        </g>
      </svg>
      <p className={styles.diagramResult}>{campaign.kind === "visa" ? "Visa support, coordinated" : campaign.days ? `A coordinated ${campaign.days}-day trip` : "Your journey, coordinated"}<br />with Top Nomads</p>
    </div>
  );
}

export function CampaignSalesPage({ campaign }: { campaign: Campaign }) {
  return (
    <>
    <CampaignMotion>
      <main className={styles.page} id="gpt-campaign-main">
        <section className={styles.hero} aria-labelledby="gpt-campaign-title" data-campaign-hero data-current-package={campaign.dateNote ? "true" : undefined} data-single-destination={campaign.journey.length === 1 ? "true" : undefined}>
          <nav className={styles.campaignNavigation} aria-label="Campaign navigation">
            <TransitionLink className={styles.campaignBrand} id="gpt-campaign-brand-link" href="/" aria-label="Top Nomads home">
              <Image src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width={220} height={90} />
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
            <h2 id="gpt-journey-heading" data-campaign-display>{campaign.kind === "visa" ? "The three fair phases" : campaign.days ? `The ${campaign.days}-day journey` : "Your retreat route"}</h2>
            <p data-campaign-copy>{campaign.journeyIntroduction}</p>
          </div>
          <div className={styles.deckStage} data-campaign-stage>
            <div className={styles.deckSurface} data-campaign-deck-surface>
            <ol className={styles.deckList}>
              {campaign.journey.map((card, index) => (
                <li key={card.id} className={`${styles.journeyCard} ${styles[card.surface]}`} data-campaign-card>
                  <div className={styles.cardHeader}><span>({index + 1})</span><span>{card.title} · {campaign.kind === "visa" ? "Fair phase" : destinationDuration(card)}</span></div>
                  <h3 className={styles.cardTitle}>{card.title}<span>{campaign.kind === "visa" ? "Guangzhou, China" : destinationDuration(card)}</span></h3>
                  <p className={styles.cardCopy}>{card.description}</p>
                  {card.image ? (
                    <div className={styles.cardMedia}>
                      <Image src={card.image.src} alt={card.image.alt} fill sizes="(max-width: 767px) 42vw, 36vw" quality={82} style={{ objectPosition: card.image.position }} />
                    </div>
                  ) : (
                    <div className={styles.cardSummary}><span>{campaign.kind === "visa" ? index + 1 : campaign.days ?? ""}</span><p>{campaign.kind === "visa" ? "Fair phase. Visa support available." : "One considered journey."}</p></div>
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
          {campaign.services.length > 0 && <div data-campaign-diagram><HandledDiagram campaign={campaign} /></div>}
          {campaign.offers && <dl className={styles.visaOffers}>{campaign.offers.map(offer => <div key={offer.title}><dt>{offer.title}</dt><dd><strong><Money amount={offer.price} base={campaign.baseCurrency ?? "NGN"} /></strong><p>{offer.description}</p></dd></div>)}</dl>}
          {campaign.addOns?.map(note => <p key={note} className={styles.addOn}>{note}</p>)}
          <div className={styles.closingAction} data-campaign-rise>
            <BookingLink campaign={campaign} source="closing" />
            <div className={styles.closingTerms}>
              <PaymentTerms campaign={campaign} />
            </div>
          </div>
        </section>

        {campaign.flyer && <section className={styles.flyerSection} aria-labelledby="gpt-campaign-flyer-heading">
          <div><h2 id="gpt-campaign-flyer-heading">The campaign flyer</h2><p>Explore the advertised offer, then speak with our team about dates and availability.</p><a href={campaign.flyer.src} target="_blank" rel="noopener noreferrer" className={styles.destinationLink}>Open full-size flyer</a></div>
          <a href={campaign.flyer.src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${campaign.title} flyer in a new tab`}><img src={campaign.flyer.src} width={campaign.flyer.width} height={campaign.flyer.height} alt={`${campaign.title} campaign flyer. Offer details are provided in text on this page.`} loading="lazy" decoding="async" /></a>
        </section>}

        <section className={styles.customTrip} aria-labelledby="gpt-campaign-custom-heading">
          <div>
            <h2 id="gpt-campaign-custom-heading" data-campaign-display>Not what you had in mind?</h2>
            <p>Different destinations, dates or pace. Tell us what you are looking for and we will help you plan a trip around you.</p>
          </div>
          <div className={styles.customAction}>
            <a id={`gpt-sales-custom-${campaign.slug}`} className={styles.bookingButton} href="/plan">
              <span>Plan your trip</span>
            </a>
            <p>A short form, then a quote for your trip.</p>
          </div>
        </section>
      </main>
    </CampaignMotion>
    <Footer homePage={false} />
    </>
  );
}
