import InfoPage from "@/components/gpt_InfoPage";
import { pageMetadata, homeShareImage } from "@/data/gpt_seo";

export const metadata = pageMetadata("/academy", "Top Nomads Academy | Top Nomads", "We help guest-facing teams practise the moments that shape a visit, from welcoming a guest and explaining an itinerary to handling a change of plans.", homeShareImage);

export default function Page() {
  return <InfoPage title="Top Nomads Academy">
    <h2>Hospitality training for tourism teams</h2>
    <p>We help guest-facing teams practise the moments that shape a visit, from welcoming a guest and explaining an itinerary to handling a change of plans.</p>
    <h2>Training and assessment</h2>
    <p>The Academy prepares staff for service standards in tourism and hospitality. Top Nomads Academy does not certify anyone. Assessment sits with the relevant national body.</p>
    <h2>Plan a training session</h2>
    <p>Tell us where your team works, how many people will attend and which guest situations you want to practise.</p>
  </InfoPage>;
}
