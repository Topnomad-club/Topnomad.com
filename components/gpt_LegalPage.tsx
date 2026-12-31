import Footer from "./gpt_SiteFooter";
import TransitionLink from "./gpt_TransitionLink";
import { JsonLd } from "./gpt_seo/gpt_JsonLd";
import { LEGAL_PAGES, PRIVACY_PATH, TERMS_PATH, type LegalPageId } from "@/data/gpt_legal";
import { SITE_URL } from "@/data/gpt_indexing";
import { SITE_CONTACT } from "@/data/gpt_siteContact";
import { REFUND_TEXT } from "./gpt_campaign_sales/gpt_salesCampaigns";
import styles from "./gpt_LegalPage.module.css";

const contactHref = `mailto:${SITE_CONTACT.email}`;

function PrivacyPolicy() {
  return <>
    <p>Top Nomads Ltd. is responsible for personal information collected through this site. Our business address is 47 Danaturu Crescent, Garki Mall, Nigeria. Our company registration number is RC 8835619. For privacy questions or requests, email <a href={contactHref}>{SITE_CONTACT.email}</a>.</p>

    <section>
      <h2>Information we collect</h2>
      <p>When you enquire, we collect the details you provide, including your name, email, preferred contact channel, phone number if relevant, and information about your trip. Depending on the enquiry, this can include countries, dates, traveller count, passport nationality, country of residence, travel purpose, budget, pickup and drop-off details, and notes. The form marks which answers are required. We use them to understand and respond to your request.</p>
      <p>Please keep passport numbers, passport scans, payment card details and medical information out of the enquiry form. If a confirmed service needs documents, ask our team how to supply them. Share details about other travellers only when you have permission to do so.</p>
    </section>

    <section>
      <h2>Why we use your information</h2>
      <ul>
        <li><strong>Enquiries and bookings.</strong> We use your details to reply, assess what we can arrange, prepare a quote and provide services you later book. This is necessary to take steps you request before a contract or to carry out an agreed service.</li>
        <li><strong>Updates you ask for.</strong> Newsletter signup is separate and optional. We use your email for travel updates on the basis of your signup. You can withdraw consent through the unsubscribe link, where provided, or by contacting us. Sending an enquiry does not subscribe you.</li>
        <li><strong>Operating the website.</strong> We use technical data to maintain the website, investigate errors and prevent misuse. These activities support our legitimate interests in providing a reliable service. The analytics tools described below help us understand how visitors use the site.</li>
        <li><strong>Legal obligations.</strong> We may use or retain information for legal, accounting, regulatory or dispute-handling purposes where applicable.</li>
      </ul>
      <p>The form can use your service type and budget to determine which follow-up option appears, such as an invitation to continue on WhatsApp. It does not decide visa eligibility or confirm a booking or payment. You can ask our team to review your enquiry directly.</p>
    </section>

    <section>
      <h2>Who receives information</h2>
      <p>Website hosting and logs use Vercel. Resend processes enquiry notifications and stores our contact list: the email addresses given when signing up for the newsletter, and the name and email address given with an enquiry. Contacts from enquiries are marked as not subscribed. Our email providers handle messages delivered to our team. If you choose WhatsApp, opening the link passes the prefilled message to WhatsApp. Review, edit or remove the text before sending it in WhatsApp.</p>
      <p>If you ask us to arrange a service, we may share the details needed for that service with relevant travel providers, such as airlines, hotels, transfer operators and guides, or with visa authorities where needed. We may also disclose information to a regulator or authority when the law requires it.</p>
      <p>Some website providers and travel suppliers process information outside Nigeria. Any transfer is subject to the Nigeria Data Protection Act. You can contact us for details about a transfer and the safeguards that apply.</p>
    </section>

    <section id="cookies">
      <h2>Cookies, browser storage and analytics</h2>
      <p>Unsubmitted enquiry answers are held in memory in the current tab. Reloading or closing that tab clears the draft. Sending an enquiry, emailing us or using WhatsApp can create a separate record with the relevant service. The website also uses browser storage to restore your position and travel browsing choices within the tab.</p>
      <p>Analytics is optional. It stays off until you allow it, and you can change your mind at any time through Cookie settings at the bottom of our pages. We remember your choice in this browser. We do not use advertising cookies today.</p>
      <p>If you allow analytics and it is enabled, PostHog measures site use and form progress using a browser session identifier. The site's PostHog integration respects browser Do Not Track and does not record sessions or send names, contact details or free-text answers in form events. If you allow it and it is enabled, Google Analytics can use cookies or similar identifiers to measure visits and site interactions. You can manage browser storage through your browser settings.</p>
    </section>

    <section>
      <h2>How long we keep information</h2>
      <p>We keep enquiry information for as long as needed to respond and handle follow-up. Booking records may be kept longer to provide the service, meet accounting or legal requirements, or resolve a dispute. We keep newsletter subscription details while you are subscribed and may keep a record of an opt-out to honour it.</p>
      <p>For visitor-level website analytics, our retention targets are 12 months in PostHog and up to 14 months in Google Analytics, where those services are enabled. Actual deletion timing depends on the service settings and deletion schedule. For longer-term analysis we can keep aggregate reports, such as monthly enquiry counts, that cannot identify individual travellers. Contact us for the retention period that applies to your information.</p>
    </section>

    <section>
      <h2>Your privacy rights</h2>
      <p>Depending on the circumstances, you can request access to or a copy of your information, correct it, ask us to erase it or restrict its use, object to processing, or request portability where applicable. You can withdraw consent at any time where we rely on it. You can also ask for human review of an automated decision that affects you.</p>
      <p>Email <a href={contactHref}>{SITE_CONTACT.email}</a> to make a request. You can also <a href="https://services.ndpc.gov.ng/breach/">lodge a complaint with the Nigeria Data Protection Commission</a>.</p>
    </section>
  </>;
}

function BookingTerms() {
  return <>
    <p>These terms cover use of the Top Nomads website and travel enquiries made to Top Nomads Ltd., RC 8835619. For questions, contact <a href={contactHref}>{SITE_CONTACT.email}</a>.</p>

    <section>
      <h2>An enquiry is the first step</h2>
      <p>Submitting Plan My Trip asks us to review what you need. It does not reserve a place, confirm a booking or take payment. If the form displays a sending error, use the retry or contact options shown with your reference.</p>
    </section>

    <section>
      <h2>Quotes and booking confirmation</h2>
      <p>Campaign pages describe advertised offers. Dates, prices, currency, availability and inclusions depend on the offer and may change before you book. Check whether the price is per person, starts from an advertised amount or depends on a room-sharing arrangement.</p>
      <p>Before payment, check the written quote for the total price, included and excluded services, payment schedule, and the change and cancellation terms for your booking. A booking is confirmed when we confirm it to you in writing. Ask us to explain any term before paying.</p>
    </section>

    <section>
      <h2>Visas and travel documents</h2>
      <p>Visa assistance covers the scope described in your quote. Embassies and immigration authorities make decisions about visas and entry. We cannot guarantee a visa, admission to a country or a processing time. Give us accurate information and confirm that travellers have valid documents and meet the applicable entry requirements.</p>
      <p>Where a trip booking advertises a visa-refusal refund, the published offer states: {REFUND_TEXT} Ask the team to confirm how that rule applies to your booking before you pay.</p>
    </section>

    <section>
      <h2>Changes, cancellations and refunds</h2>
      <p>If you need to change or cancel, email the team with your booking reference. The conditions vary by the services booked and are set out in the quote, subject to applicable law. Any cancellation charge must be reasonable where the law requires it. If a supplier changes or cancels a service, contact us about the available options and any refund rights that apply.</p>
      <p>Your statutory consumer rights apply, including any rights relating to cancellation of advance bookings and remedies for services that fall below the required standard.</p>
    </section>

    <section>
      <h2>Travel providers and complaints</h2>
      <p>Travel services may be provided by third parties, such as airlines, hotels, drivers and guides. Relevant provider terms apply to their services alongside your booking terms and applicable consumer law.</p>
      <p>If something goes wrong, contact <a href={contactHref}>{SITE_CONTACT.email}</a> with your enquiry or booking reference. You can also consult the <a href="https://fccpc.gov.ng/consumers/consumer-rights-responsibilities/rights-responsibilities/">FCCPC consumer rights guidance</a>.</p>
    </section>
  </>;
}

export default function LegalPage({ document }: { document: LegalPageId }) {
  const page = LEGAL_PAGES[document];
  const isPrivacy = document === "gpt_privacy";
  return <>
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: SITE_URL + page.path,
    }} />
    <main id="gpt-legal-main" className={styles.page}>
      <TransitionLink className={styles.back} href="/">Top Nomads home</TransitionLink>
      <article aria-labelledby="gpt-legal-title">
        <h1 id="gpt-legal-title">{page.title}</h1>
        {isPrivacy ? <PrivacyPolicy /> : <BookingTerms />}
      </article>
      <nav className={styles.related} aria-label="Related documents">
        <TransitionLink href={isPrivacy ? TERMS_PATH : PRIVACY_PATH}>{isPrivacy ? "Terms and Conditions" : "Privacy Policy"}</TransitionLink>
        <TransitionLink href={SITE_CONTACT.planHref}>Plan My Trip</TransitionLink>
      </nav>
    </main>
    <Footer homePage={false} topHref="#gpt-legal-main" />
  </>;
}
