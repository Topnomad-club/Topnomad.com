import InfoPage from "@/components/gpt_InfoPage";
import { pageMetadata, homeShareImage } from "@/data/gpt_seo";

export const metadata = pageMetadata("/refund", "Cancellation/Refund Policy | Top Nomads", "Contact us with your booking reference, travel dates and the change you need. We will review the supplier conditions and the terms of your confirmed booking.", homeShareImage);

export default function Page() {
  return <InfoPage title="Cancellation/Refund Policy">
    <h2>Changing your plans</h2>
    <p>Contact us with your booking reference, travel dates and the change you need. We will review the supplier conditions and the terms of your confirmed booking.</p>
    <h2>Refunds</h2>
    <p>The amount available depends on the package, supplier charges and when you cancel. Ask the team for the applicable deductions and expected timing for your booking.</p>
    <h2>Visa refusal</h2>
    <p>For the Thailand–Malaysia–Singapore, Thailand–Cambodia–Vietnam and Cancún–Cabo campaigns with a published visa-refusal refund, the visa fee and processing fee are excluded from the refund. Check your written offer for the rule that applies to your trip.</p>
  </InfoPage>;
}
