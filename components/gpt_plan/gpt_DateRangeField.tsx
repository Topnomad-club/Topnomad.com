"use client";

import { useMemo, useState } from "react";
import { PLAN_MONTHS, TIMING_UNDECIDED } from "./gpt_planConfig";
import styles from "./gpt_PlanFlow.module.css";
import CampaignGlyph from "../gpt_CampaignGlyph";

const MONTHS: readonly string[] = PLAN_MONTHS;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Local-time y-m-d key. Avoids the UTC shift Date.toISOString() introduces. */
const key = (year: number, month: number, day: number) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const partsOf = (value: string) => value.split("-").map(Number) as [number, number, number];
const pretty = (value: string) => { const [y, m, d] = partsOf(value); return `${d} ${MONTHS[m - 1]} ${y}`; };

/** The stored answer is what the team reads in the enquiry email. */
export function formatRange(start: string, end: string) {
  if (!start) return "";
  if (!end || end === start) return pretty(start);
  return `${pretty(start)} to ${pretty(end)}`;
}

/** Parses a stored answer back into the calendar's state. */
export function parseRange(value: string): { start: string; end: string; undecided: boolean } {
  if (value === TIMING_UNDECIDED) return { start: "", end: "", undecided: true };
  const found = [...value.matchAll(/(\d{1,2}) ([A-Za-z]+) (\d{4})/g)].map((match) => {
    const month = MONTHS.indexOf(match[2]);
    return month < 0 ? "" : key(Number(match[3]), month, Number(match[1]));
  }).filter(Boolean);
  return { start: found[0] ?? "", end: found[1] ?? "", undecided: false };
}

export default function DateRangeField({ id, value, change, blur, invalid, describedBy }: {
  id: string; value: string; change: (next: string) => void; blur: () => void; invalid: boolean; describedBy?: string;
}) {
  const { start, end, undecided } = parseRange(value);
  const today = useMemo(() => { const now = new Date(); return key(now.getFullYear(), now.getMonth(), now.getDate()); }, []);
  const [cursor, setCursor] = useState(() => {
    const [y, m] = start && start >= today ? partsOf(start) : partsOf(today);
    return { year: y, month: m - 1 };
  });

  const { year, month } = cursor;
  // Monday-first offset for the 1st of the month.
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const atStart = year * 12 + month <= partsOf(today)[0] * 12 + partsOf(today)[1] - 1;

  const shift = (step: number) => setCursor(({ year: y, month: m }) => {
    const next = new Date(y, m + step, 1);
    return { year: next.getFullYear(), month: next.getMonth() };
  });

  const pick = (day: string) => {
    // First tap sets a single day. Second tap extends it into a range, unless
    // it lands before the start, which restarts the selection there.
    if (!start || (start && end) || day < start) change(formatRange(day, ""));
    else if (day === start) change("");
    else change(formatRange(start, day));
  };

  const setUndecided = (on: boolean) => change(on ? TIMING_UNDECIDED : "");

  const summary = undecided ? TIMING_UNDECIDED
    : start ? `${formatRange(start, end)}${end && end !== start ? "" : ". Tap another day for a range."}`
    : "No dates selected yet";

  return <div className={styles.dateField}>
    <div className={styles.dateCalendar} role="group" aria-label="Choose your travel dates" aria-describedby={describedBy} data-disabled={undecided || undefined}>
      <div className={styles.dateNav}>
        <button type="button" onClick={() => shift(-1)} disabled={atStart || undecided} aria-label="Previous month"><CampaignGlyph name="chevron-left" size={20} /></button>
        <strong aria-live="polite">{MONTHS[month]} {year}</strong>
        <button type="button" onClick={() => shift(1)} disabled={undecided} aria-label="Next month"><CampaignGlyph name="chevron-right" size={20} /></button>
      </div>
      <div className={styles.dateWeekdays} aria-hidden="true">{WEEKDAYS.map((day) => <span key={day}>{day.slice(0, 1)}</span>)}</div>
      <div className={styles.dateGrid}>
        {Array.from({ length: lead }, (_, index) => <span key={`pad${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const day = key(year, month, index + 1);
          const past = day < today;
          const isStart = day === start;
          const isEnd = Boolean(end) && day === end;
          const inside = Boolean(start && end) && day > start && day < end;
          return <button key={day} type="button" disabled={past || undecided} onClick={() => pick(day)} onBlur={blur}
            className={styles.dateDay} data-selected={isStart || isEnd || undefined} data-inside={inside || undefined}
            aria-pressed={isStart || isEnd || inside}
            aria-label={`${index + 1} ${MONTHS[month]} ${year}${isStart ? ", start of trip" : ""}${isEnd ? ", end of trip" : ""}`}>
            {index + 1}
          </button>;
        })}
      </div>
    </div>
    <p className={styles.dateSummary} role="status" aria-invalid={invalid}>{summary}</p>
    <div className={styles.dateActions}>
      <label className={styles.dateUndecided}>
        <input id={id} type="checkbox" checked={undecided} aria-invalid={invalid} aria-describedby={describedBy} onBlur={blur} onChange={(event) => setUndecided(event.target.checked)} />
        <span>{TIMING_UNDECIDED}</span>
      </label>
      {(start || undecided) && <button type="button" className={styles.textButton} onClick={() => change("")}>Clear dates</button>}
    </div>
  </div>;
}
