"use client";

import { useCurrencyPricing } from "@/components/gpt_currency/gpt_Currency";
import { tierPrice, type Answers, type Errors, type Field } from "./gpt_planConfig";
import CountryField from "./gpt_CountryField";
import DateRangeField from "./gpt_DateRangeField";
import { APPLY_BUDGETS } from "@/data/gpt_enquiryOptions";
import styles from "./gpt_PlanFlow.module.css";

export default function PlanFields({ fields, answers, errors, change, blur }: { fields: Field[]; answers: Answers; errors: Errors; change: (key: string, value: string | string[]) => void; blur: (field: Field) => void }) {
  const pricing = useCurrencyPricing();
  return <div className={styles.fields}>{fields.map((field) => {
    const id = `gpt_plan_${field.id}`;
    const value = answers[field.id] ?? "";
    const error = errors[field.id];
    const describedBy = [field.hint || field.type === "budget" ? `${id}_hint` : "", error ? `${id}_error` : ""].filter(Boolean).join(" ") || undefined;
    if (field.type === "checkboxes") return <fieldset key={field.id} className={styles.checkGroup} id={id} aria-describedby={describedBy} aria-invalid={Boolean(error)}>
      <legend>{field.label}{!field.required && <span> (optional)</span>}</legend>
      {field.options?.map((option, index) => <label key={option} className={styles.checkRow}>
        <input id={index === 0 ? `${id}_first` : undefined} type="checkbox" name={field.id} value={option} checked={Array.isArray(value) && value.includes(option)} onChange={(event) => {
          const selected = Array.isArray(value) ? value : [];
          const next = event.target.checked ? option === "Everything above" ? [option] : [...selected.filter((entry) => entry !== "Everything above"), option] : selected.filter((entry) => entry !== option);
          change(field.id, next);
        }} /><span>{option}</span>
      </label>)}
      {error && <p className={styles.errorText} id={`${id}_error`}>{error}</p>}
    </fieldset>;
    const attributes = { id, name: field.id, required: field.required, "aria-invalid": Boolean(error), "aria-describedby": describedBy, onBlur: () => blur(field), value: typeof value === "string" ? value : "", onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change(field.id, event.target.value) };
    return <div key={field.id} className={field.type === "textarea" ? styles.wideField : styles.field}>
      <label htmlFor={id}>{field.label}{!field.required && <span> (optional)</span>}</label>
      {field.hint && <p id={`${id}_hint`} className={styles.fieldHint}>{field.hint}</p>}
      {field.id === "passportCountry" ? (
        <>
          <input {...attributes} type="text" autoComplete="off" list={`${id}_options`} placeholder="Search countries" />
          <datalist id={`${id}_options`}>
            {field.options?.map(country => <option key={country} value={country} />)}
          </datalist>
        </>
      ) : field.type === "daterange" ? <DateRangeField id={id} value={typeof value === "string" ? value : ""} change={(next) => change(field.id, next)} blur={() => blur(field)} invalid={Boolean(error)} describedBy={describedBy} /> : field.type === "countries" ? <CountryField id={id} selected={Array.isArray(value) ? value : []} change={(next) => change(field.id, next)} blur={() => blur(field)} invalid={Boolean(error)} describedBy={describedBy} /> : field.type === "budget" ? (
        <>
          <select {...attributes}>
            <option value="">Choose a tier</option>
            {APPLY_BUDGETS.map(tier => (
              <option value={tier.value} key={tier.value}>{tier.tier}: {tierPrice(tier, pricing)}</option>
            ))}
          </select>
          <p id={`${id}_hint`} className={styles.fieldHint} aria-live="polite">
            {APPLY_BUDGETS.find(tier => tier.value === value)?.hint}
          </p>
        </>
      ) : field.type === "select" ? <select {...attributes}><option value="">Choose an option</option>{field.id === "departure" && typeof value === "string" && value && !field.options?.includes(value) && <option value={value}>{value}</option>}{field.options?.map((option) => <option key={option}>{option}</option>)}</select> : field.type === "textarea" ? <textarea {...attributes} rows={3} maxLength={1200} /> : <input {...attributes} type={field.type ?? "text"} min={field.min} max={field.max} maxLength={200} inputMode={field.type === "number" ? "numeric" : undefined} />}
      {error && <p className={styles.errorText} id={`${id}_error`}>{error}</p>}
    </div>;
  })}</div>;
}
