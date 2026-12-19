import InfoPage from "@/components/gpt_InfoPage";
import { pageMetadata, homeShareImage } from "@/data/gpt_seo";

export const metadata = pageMetadata("/terms", "Terms & Conditions | Top Nomads", "An enquiry starts a conversation. Your place is reserved only after the team confirms your booking. Check names, travel dates, inclusions and payment deadlines against your written quote.", homeShareImage);

export default function Page() {
  return <InfoPage title="Terms &amp; Conditions">
    <h2>Making a request</h2>
    <p>An enquiry starts a conversation. Your place is reserved only after the team confirms your booking. Check names, travel dates, inclusions and payment deadlines against your written quote.</p>
    <h2>Prices and payment</h2>
    <p>Published trip prices are per person in the displayed currency, based on sharing where indicated. We confirm availability, the billing currency and applicable supplier conditions at quote. Separate destinations may require a new quote.</p>
    <h2>Travel documents</h2>
    <p>Check the documents needed for your route before departure. Visa support covers application preparation. The relevant authorities decide whether to issue a visa and how long processing takes.</p>
  </InfoPage>;
}
