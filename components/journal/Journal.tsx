"use client";

import { motion, useReducedMotion } from "framer-motion";
import { JOURNAL } from "@/lib/content";
import { ease } from "@/motion/easing";
import { inViewEarly } from "@/motion/presets";
import s from "./Journal.module.css";

/* "Motion should be quieter here." So this is the only section whose entrance
 * is opacity alone — no rise, no mask, no stagger beyond a slow one. Journal
 * sits second from bottom in §31's intensity ranking for a reason.
 *
 * RE-ENABLED AS "BLOG" — founder's revision list item 4, parts i/iv/v
 * (16 Sept). `id` changed from "journal" to "blog" to match the new nav
 * entry (see NAV in lib/content.ts). The "All entries" link and each card's
 * "Read" link are GONE, on purpose, not an oversight: both used to point at
 * `#journal`, which was this same landing-page-only section rather than any
 * real per-article page or archive — a link that promised content that does
 * not exist. A nav item that leads here is honest; a card that pretends to
 * open a specific article is not. The cards are presentational now — same
 * copy, same layout, no dead affordance. */

export function Journal() {
  const reduce = useReducedMotion();
  const [lead, ...rest] = JOURNAL;

  return (
    <section className={s.section} id="blog" aria-labelledby="journal-h">
      <div className={s.head}>
        <div>
          <span className={`kicker ${s.kicker}`}>Also in this issue</span>
          <h2 id="journal-h" className={`display ${s.title}`}>
            What we&rsquo;re learning on the ground.
          </h2>
        </div>
      </div>

      <motion.article
        className={s.lead}
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1, transition: { duration: 0.9, ease: ease.entrance } }}
        viewport={inViewEarly}
      >
        <p className={s.meta}>
          {lead.category} · {lead.kind}
        </p>
        <div>
          <h3 className={`display ${s.leadTitle}`}>{lead.title}</h3>
          <p className={s.leadBody}>{lead.body}</p>
        </div>
      </motion.article>

      {rest.map((entry, i) => (
        <motion.article
          key={entry.id}
          className={s.entry}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{
            opacity: 1,
            transition: { duration: 0.9, delay: 0.1 + i * 0.1, ease: ease.entrance },
          }}
          viewport={inViewEarly}
        >
          <p className={s.meta}>
            {entry.category} · {entry.kind}
          </p>
          <div>
            <h3 className={s.entryTitle}>{entry.title}</h3>
          </div>
        </motion.article>
      ))}
    </section>
  );
}
