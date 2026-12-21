"use client";

import { textAnswer, validateContact, type Answers, type Errors } from "./gpt_planConfig";
import styles from "./gpt_PlanFlow.module.css";

export default function PlanContact({ contact, errors, change, setErrors }: { contact: Answers; errors: Errors; change: (key: string, value: string) => void; setErrors: (errors: Errors) => void }) {
  const update = (key: string, value: string) => {
    change(key, value);
    if (errors[key] && !validateContact({ ...contact, [key]: value })[key]) { const next = { ...errors }; delete next[key]; setErrors(next); }
  };
  const phone = ["WhatsApp", "Phone"].includes(textAnswer(contact, "channel"));
  function blur(key: string) {
    const error = validateContact(contact)[key];
    const next = { ...errors };
    if (error) next[key] = error; else delete next[key];
    setErrors(next);
  }
  return <div className={styles.fields}>
    {([
      { key: "name", label: "Full name", type: "text", complete: "name" },
      { key: "email", label: "Email address", type: "email", complete: "email" },
    ] as const).map((field) => <div className={styles.field} key={field.key}>
      <label htmlFor={`gpt_plan_${field.key}`}>{field.label}</label>
      <input id={`gpt_plan_${field.key}`} name={field.key} type={field.type} autoComplete={field.complete} required maxLength={field.key === "name" ? 120 : 254} spellCheck={field.key === "email" ? false : undefined} value={textAnswer(contact, field.key)} onChange={(event) => update(field.key, event.target.value)} onBlur={() => blur(field.key)} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `gpt_plan_${field.key}_error` : undefined} />
      {errors[field.key] && <p className={styles.errorText} id={`gpt_plan_${field.key}_error`}>{errors[field.key]}</p>}
    </div>)}
    <fieldset className={styles.channel} id="gpt_plan_channel" aria-invalid={Boolean(errors.channel)} aria-describedby={errors.channel ? "gpt_plan_channel_error" : undefined}>
      <legend>How would you prefer us to reach you?</legend>
      <div>{["Email", "WhatsApp", "Phone"].map((option) => <label key={option}><input type="radio" name="channel" value={option} checked={contact.channel === option} onChange={() => update("channel", option)} />{option}</label>)}</div>
      {errors.channel && <p className={styles.errorText} id="gpt_plan_channel_error">{errors.channel}</p>}
    </fieldset>
    {phone && <div className={styles.field}>
      <label htmlFor="gpt_plan_phone">Phone number, including country code</label>
      <input id="gpt_plan_phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} value={textAnswer(contact, "phone")} onChange={(event) => update("phone", event.target.value)} onBlur={() => blur("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "gpt_plan_phone_error" : undefined} />
      {errors.phone && <p className={styles.errorText} id="gpt_plan_phone_error">{errors.phone}</p>}
    </div>}
    <div className={styles.permission}>
      <label className={styles.checkRow}><input id="gpt_plan_consent" name="consent" type="checkbox" required checked={contact.consent === "yes"} onChange={(event) => update("consent", event.target.checked ? "yes" : "")} aria-invalid={Boolean(errors.consent)} aria-describedby="gpt_plan_consent_hint gpt_plan_consent_error" /><span>Top Nomads may contact me about this request.</span></label>
      <p id="gpt_plan_consent_hint" className={styles.fieldHint}>This is not a newsletter sign-up. We do not need passport scans, payment information or an account to start.</p>
      <p id="gpt_plan_consent_error" className={styles.errorText}>{errors.consent}</p>
    </div>
  </div>;
}
