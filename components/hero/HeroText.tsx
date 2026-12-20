"use client";

import s from "./Hero.module.css";

/* UNMOUNTED — client brief, 16 Sept, merge of / and /start: "The hero
 * carries no text. No headline, no subheadline, no button. Video and the
 * brand mark only." Hero.tsx no longer renders this component; see that
 * file's own header. This file is kept, not deleted, for two reasons: the
 * CSS classes it depends on (`.inner`, `.title`, `.line`, `.lineInner`, the
 * `rise` keyframe, all in Hero.module.css) are left in place rather than
 * pruned, so this still renders correctly if a future brief ever wants
 * hero text back; and the choreography comment below documents a real,
 * previously-approved animation sequence that took real measurement to get
 * right (see the "CSS, NOT JAVASCRIPT" note in Hero.module.css) — worth
 * keeping on file rather than re-deriving from scratch later.
 *
 * WHERE ITS ROLE WENT: the headline/subheadline/CTA this component used to
 * carry ("Africa" / "Handled.") are replaced, not relocated — the merged
 * page's new OFFER section (components/offer/Offer.tsx) carries a
 * different, longer headline sourced from /start's own hero copy
 * (START.hero in lib/content.ts), and IS now the page's <h1> in this
 * component's place, immediately below the fold rather than inside it.
 *
 * THE ARRIVAL — the page must feel like it opened, not like it loaded.
 *
 * The choreography itself lives in Hero.module.css and runs on CSS keyframes
 * so it starts at first paint instead of waiting for hydration.
 *
 * SIMPLIFIED TO TWO WORDS, CENTRED — client's direction, 26 Aug, against a
 * reference (Joby): the kicker, the supporting line and the body CTA are
 * gone from here entirely. The video already establishes "Africa"; the
 * hero's own job now is just to say the promise plainly and get out of the
 * way. The CTA did not disappear — it moved into the nav bar's top-right
 * slot (Nav.tsx), which is also why nothing here needs a click handler any
 * more. */

const LINES = ["Africa", "Handled."];

export function HeroText() {
  return (
    <div className={s.inner}>
      <h1 className={`display ${s.title}`}>
        {LINES.map((line) => (
          <span key={line} className={s.line}>
            <span className={s.lineInner}>{line}</span>
          </span>
        ))}
      </h1>
    </div>
  );
}
