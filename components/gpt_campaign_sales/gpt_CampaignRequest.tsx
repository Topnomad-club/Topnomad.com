import { campaignInterest, type Campaign } from "./gpt_salesCampaigns";
import { Money } from "@/components/gpt_currency/gpt_Currency";
import { campaignRequestOptions } from "./gpt_campaignRequests";
import styles from "./gpt_CampaignRequest.module.css";

/** Native GET form to /apply: the chosen option travels as ?interest= even without hydration, and the form qualifies the visitor before WhatsApp. */
export function CampaignRequest({ campaign }: { campaign: Campaign }) {
  const options = campaignRequestOptions(campaign);
  if (options.length < 3) return null;

  return (
    <section className={styles.section} id="gpt-campaign-your-way" aria-labelledby="gpt-campaign-request-heading" data-campaign-customize>
      <div className={styles.introduction}>
        <h2 id="gpt-campaign-request-heading" data-campaign-display>Just one destination?</h2>
        <p data-campaign-copy>You do not have to take the whole journey. Choose the place you have in mind and we will talk through a trip around you.</p>
        <p className={styles.priceNote} id="gpt-campaign-request-pricing">The advertised package price covers the full journey. A destination-only trip needs a separate quote.</p>
        {campaign.dateNote && <p className={styles.priceNote}>{campaign.dateNote}</p>}
      </div>
      <form className={styles.form} action="/plan" method="get" aria-describedby="gpt-campaign-request-pricing gpt-campaign-request-note">
        <input type="hidden" name="type" value="campaign" /><input type="hidden" name="campaign" value={campaign.slug} />
        <fieldset className={styles.choices}>
          <legend>What would you like to discuss?</legend>
          <div className={styles.options}>
            {options.map((option) => (
              <label className={styles.option} key={option.id}>
                <input type="radio" name="destination" value={option.id} defaultChecked={option.kind === "full"} data-request-kind={option.kind} required />
                <span className={styles.optionText}>
                  <strong>{option.title}</strong>
                  <span>{option.detail}</span>
                </span>
                <span className={styles.optionPrice}>
                  {option.kind === "full" ? <><strong>{campaign.priceFrom && "From "}<Money amount={campaign.price} base={campaign.baseCurrency ?? "NGN"} /></strong><span>{campaign.priceBasis ?? "per person"}</span></> : <span>Separate quote</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.requestSummary}>
          <p className={styles.fullSummary}>We will confirm availability and the booking details for the full package.</p>
          <p className={styles.destinationSummary}>We will confirm a separate price and suitable dates for your chosen destination.</p>
          <button id={`gpt-campaign-selection-${campaign.slug}`} type="submit" className={styles.submit}>
            <span>Discuss the trip</span>
          </button>
          <p className={styles.requestNote} id="gpt-campaign-request-note">Your choice opens a short form. Once it is done, you continue on WhatsApp. Nothing is booked automatically.</p>
        </div>
      </form>
    </section>
  );
}
