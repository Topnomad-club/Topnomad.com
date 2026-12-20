import { FAQ } from "@/lib/content";
import s from "./Faq.module.css";

/* ==========================================================================
   FAQ — founder's revision list item 11 (16 Sept). "Add a frequently asked
   questions segment." See lib/content.ts's FAQ comment for how each answer
   was sourced (and what was left out for lack of a source) — this file is
   presentation only, no copy is authored here.

   THE ONLY FAQ ON THE MERGED PAGE — client brief, 16 Sept, merge of / and
   /start. The retired /start route carried a second, four-entry FAQ
   (StartFaq.tsx, filtering the same FAQ export down to START.faqQuestions)
   sized for a narrow, self-serve landing page with one audience. The merged
   homepage is not that page: by the time a visitor reaches this section they
   have also seen Groups, Academy, Services and Partners, so the two
   questions StartFaq dropped — Academy certification and "who do you work
   with" — are back in scope (a B2B visitor who just read Academy's own
   section has exactly the certification question this file's full set
   answers; a visitor who just read Partners may want it restated as a
   direct Q&A). The full six-entry set converts better for a page this wide;
   StartFaq.tsx and its module are deleted, not kept mounted alongside this
   one — see app/page.tsx's colour-rhythm comment for where this decision
   is recorded page-wide.

   PLACEMENT: after Blog, before Closing — late, near the decision point,
   immediately before the page's final call to action (app/page.tsx has the
   full page-order note). A visitor who has read Tours/Groups/Academy/
   Services/Partners and is close to enquiring is exactly who still has a
   handful of practical questions before they act.

   GROUND: cream, shared with Story/Route/Tours/Blog rather than a new
   accent (§2A.7 — "adding a section means sharing an existing ground,
   never inventing a new one"). Every accent colour is already spoken for
   (sage/Groups, terracotta-700/Academy, gold/Services+Partners,
   savanna-900/pull quote+Closing), so cream — the page's own default
   background — is the one ground left to share, and it keeps the quiet
   beat Blog already opened running one section longer before Closing's
   dark field arrives.

   INTERACTION: native <details>/<summary> — real disclosure semantics for
   free (keyboard-operable, exposed to assistive tech as expanded/collapsed
   without any aria wiring), no JS state and no risk of a CSS-only trick
   that fights the accessibility tree. `name` groups every item into one
   exclusive accordion (only one open at a time) — supported in every
   browser this build already targets since Journal/Academy assume modern
   evergreen support elsewhere.

   MOTION: the marker rotation and panel fade use var(--ease-ui)/
   var(--duration-ui) from app/globals.css — the "fast, decisive" pair
   already used throughout the build (Nav.module.css, Academy.module.css,
   Route.module.css and others) — not a new curve. */
export function Faq() {
  return (
    <section className={s.section} id="faq" aria-labelledby="faq-h">
      <div className={s.head}>
        <span className={`kicker ${s.kicker}`}>Before you go</span>
        <h2 id="faq-h" className={`display ${s.title}`}>
          Questions people ask us.
        </h2>
      </div>

      <div className={s.list}>
        {FAQ.map((item) => (
          <details key={item.q} className={s.item} name="faq">
            <summary className={s.question}>
              <span>{item.q}</span>
              <span className={s.icon} aria-hidden="true" />
            </summary>
            <p className={s.answer}>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
