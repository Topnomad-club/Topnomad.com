import InfoPage from "@/components/gpt_InfoPage";
import { pageMetadata, homeShareImage } from "@/data/gpt_seo";

export const metadata = pageMetadata("/privacy", "Privacy Policy | Top Nomads", "Plan My Trip asks for your itinerary, preferences, passport country and type, and contact details. Please leave passport numbers, scans and medical information out of the form.", homeShareImage);

export default function Page() {
  return <InfoPage title="Privacy Policy">
    <h2>What you share</h2>
    <p>Plan My Trip asks for your itinerary, preferences, passport country and type, and contact details. Please leave passport numbers, scans and medical information out of the form.</p>
    <h2>Your draft</h2>
    <p>Your browser keeps a draft in this tab’s session storage so you can refresh and continue. Close the tab to end the session. On a shared device, clear site data after use.</p>
    <h2>When you enquire</h2>
    <p>We use your answers to prepare a quote and follow up. Email requests are processed through our email provider. If you choose WhatsApp, review the message before sending it. We also use website analytics to understand visits and enquiry clicks. Contact us to ask about, correct or request deletion of your information.</p>
  </InfoPage>;
}
