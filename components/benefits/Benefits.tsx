import { START } from "@/lib/content";
import s from "./Benefits.module.css";

/* THREE BENEFITS — client brief, 16 Sept, merge of / and /start. Moved here
   verbatim from the retired /start route's StartBenefits.tsx (see
   START.benefits in lib/content.ts for which of TRUST's four points was
   dropped for this copy, and why); only the file's location and name
   changed, to drop the "Start" prefix now that there is no separate /start
   page for it to belong to.

   PLACEMENT: position 3, directly after the OFFER section (components/offer/
   Offer.tsx) and before Partners — the three benefits back up the offer's
   own claim before the visitor meets any proof, plain content with no
   scroll choreography, same as it ran on /start.

   GROUND: cream, continuing the same field Offer already opened rather than
   starting a new one (§2A.7). */
export function Benefits() {
  return (
    <section className={s.section} aria-label="Why Top Nomads">
      <ul className={s.grid}>
        {START.benefits.map((b) => (
          <li key={b.title} className={s.card}>
            <h2 className={`display ${s.title}`}>{b.title}</h2>
            <p className={s.body}>{b.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
