"use client";

import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import styles from "./gpt_PlanFlow.module.css";
import CampaignGlyph from "../gpt_CampaignGlyph";

export default function CountryField({ id, selected, change, blur, invalid, describedBy }: { id: string; selected: string[]; change: (countries: string[]) => void; blur: () => void; invalid: boolean; describedBy?: string }) {
  return <div>
    <select id={id} value="" aria-invalid={invalid} aria-describedby={describedBy} onBlur={blur}
      onChange={event => {
        const country = event.currentTarget.value;
        if (country && !selected.includes(country)) change([...selected, country]);
      }}>
      <option value="">{selected.length ? "Add another country" : "Select a country"}</option>
      {APPLY_COUNTRIES.filter(country => !selected.includes(country)).map(country => <option key={country} value={country}>{country}</option>)}
    </select>
    {selected.length > 0 && <ul className={styles.countrySelections} aria-label="Selected countries">
      {selected.map(country => <li key={country}><button type="button" onClick={() => change(selected.filter(item => item !== country))} aria-label={`Remove ${country}`}>{country} <span aria-hidden="true"><CampaignGlyph name="close" size={14} /></span></button></li>)}
    </ul>}
    <p className={styles.fieldHint} role="status">{selected.length} {selected.length === 1 ? "country" : "countries"} selected</p>
  </div>;
}
