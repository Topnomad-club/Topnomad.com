"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";
import { DateRangeField } from "./DateRangeField";
import { usePageTransition } from "@/components/page-transition/PageTransition";
import { track } from "@/components/analytics/Analytics";
import {
  CONTACT,
  ENQUIRY_FIELDS,
  ENQUIRY_INTRO,
  ENQUIRY_TOPICS,
  ENQUIRY_TOPIC_LABELS,
  type EnquiryTopic,
} from "@/lib/content";
import s from "./EnquiryPage.module.css";

/* ENQUIRY_TOPICS is only the SELECTABLE subset now (founder's revision list,
   item 7, 15 Sept — see lib/content.ts). "academy" and "general" are real
   topics still reached directly by CTAs elsewhere on the site, so validity
   of an incoming `?topic=` has to be checked against the full topic set
   (ENQUIRY_INTRO has an entry per EnquiryTopic), not against the dropdown.
   "trip" is deliberately excluded even though it has an ENQUIRY_INTRO entry —
   it used to route to /apply, and no live CTA opens `topic: "trip"` any more
   (strategy review item 11, 15 Sept, repointed "Plan Your Trip"/"Plan my
   trip" at "general" instead — see Nav.tsx, TourAtlas.tsx). This just folds
   any stale ?topic=trip URL into "general", exactly as it did before this
   file's dropdown was trimmed. */
function isReachableTopic(value: string | null): value is EnquiryTopic {
  return !!value && value !== "trip" && value in ENQUIRY_INTRO;
}

/* Stale topics that still have to resolve to something sensible, because
   URLs outlive the forms that generated them. A visitor can have a
   `?topic=group` link in a sent email, a browser history entry or a
   bookmark from before 16 Sept, when the client merged the group/event form
   into "Services" ("group size would fall under which service" — see
   ENQUIRY_TOPICS in lib/content.ts). "group" is no longer an EnquiryTopic at
   all, so without this it would fail `isReachableTopic` and silently land
   them on the catch-all "general" form — technically working, but stripped
   of the service and size questions they were on their way to answer.
   Mapping it to its successor keeps those links meaningful. */
const RETIRED_TOPICS: Record<string, EnquiryTopic> = {
  group: "service",
};

function resolveTopic(value: string | null): EnquiryTopic {
  if (value && RETIRED_TOPICS[value]) return RETIRED_TOPICS[value];
  return isReachableTopic(value) ? value : "general";
}

/* Fallback label for a topic a visitor can land on directly but can no
   longer pick from the dropdown (see ENQUIRY_TOPICS in lib/content.ts).
   Without this, a visitor arriving via the Academy CTA would see a
   <select> whose value matches no <option> — React renders that blank, so
   the form would silently stop announcing what it's actually for.
   Rendering the option keeps the label honest; leaving it out of
   ENQUIRY_TOPICS still means the visitor can't pick it, only switch away
   from it.

   READS FROM THE SAME MAP THE SERVER USES NOW (ENQUIRY_TOPIC_LABELS,
   lib/content.ts, 18 Sept) — this used to keep its own small copy
   (`UNLISTED_TOPIC_LABELS`), which was exactly the kind of drift that let
   the server-side lookup fall out of sync with what this page actually
   accepts. One map, read by both.

   "general" doesn't need an entry rendered here even though the shared map
   has one — founder's revision list item 9 (15 Sept) made "general" its own
   dedicated form, and the topic <select> is not rendered at all when
   topic === "general" (see below), so there is no <option> for it to
   mislabel. Only "academy" still shares the page with a visible, switchable
   dropdown. */
const UNLISTED_TOPIC_LABELS: Partial<Record<EnquiryTopic, string>> = {
  academy: ENQUIRY_TOPIC_LABELS.academy,
};

/* ==========================================================================
   /enquire — the page every button on the site now leads to. See
   EnquiryProvider.tsx and lib/content.ts for why this replaced a modal.

   THE URL IS THE HAND-OFF. A button click builds `?topic=trip&tour=...`
   through EnquiryProvider's `open()`; this page reads those same params on
   mount to decide which of the five framings in ENQUIRY_INTRO to show and
   which field values arrive already filled in. That also makes the page a
   real, bookmarkable destination rather than state that only exists while
   a modal happens to be open.

   NAV AND FOOTER, LIKE ANY OTHER PAGE. Nav.tsx is normally rendered inside
   the homepage's sticky hero and reads `--k` from that takeover to know
   whether it should be visible — there is no hero here, so `--k` simply
   falls back to its default (0), which is the fully-visible resting state.
   It only needed a `position: sticky` wrapper of its own here, since on the
   homepage it is the hero's sticky pin that keeps it in place, not
   anything in Nav itself. */

const emptyValues = () => ({} as Record<string, string>);
const CORE_KEYS = new Set(["topic"]);

export function EnquiryPage() {
  const params = useSearchParams();
  const { navigate } = usePageTransition();

  const requestedTopic = params.get("topic");
  const [topic, setTopic] = useState<EnquiryTopic>(resolveTopic(requestedTopic));

  /* How many topics this visitor could actually switch between: the
     selectable list, plus their own current topic when it is an unlisted one
     rendered purely so the field can show the right label. Drives whether the
     topic select is worth rendering at all, see below. */
  const isListed = ENQUIRY_TOPICS.some((t) => t.value === topic);
  const switchableTopicCount =
    ENQUIRY_TOPICS.length + (!isListed && UNLISTED_TOPIC_LABELS[topic] ? 1 : 0);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v = emptyValues();
    for (const [k, val] of params.entries()) if (!CORE_KEYS.has(k)) v[k] = val;
    return v;
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /* SUCCESS REPLACES THE FORM IN PLACE, BUT THE SCROLL POSITION DOESN'T
     KNOW THAT. On a long form (mobile especially — a dozen fields deep by
     the time someone hits Send) the visitor is scrolled well down the
     page; the success block is much shorter than the form it replaces, so
     without this they land looking at the FOOTER, with "Got it." sitting
     above the fold they'd have to scroll back up to see. Client's report,
     26 Aug. */
  useEffect(() => {
    if (status === "success")
      sectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [status]);

  const setField = (key: string, v: string) =>
    setValues((prev) => ({ ...prev, [key]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (values.company) {
      setStatus("success");
      return;
    }
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, ...values }),
      });
      if (!res.ok) throw new Error();
      // GA4 — lead_submit fires ONLY here, a real successful send. It never
      // fires from the honeypot short-circuit above (that is a spam trap
      // showing a bot a fake success, not a real lead) and never from the
      // catch block below. See components/analytics/Analytics.tsx for the
      // full three-event account.
      track("lead_submit");
      setStatus("success");
    } catch {
      setStatus("idle");
      setError(
        `That didn't send. Try again, or email us directly at ${CONTACT.email}.`
      );
    }
  };

  const intro = ENQUIRY_INTRO[topic];
  const fields = ENQUIRY_FIELDS[topic];

  return (
    <>
      <div className={s.navWrap}>
        <Nav light />
      </div>

      <main className={s.section} ref={sectionRef}>
        <div className={s.inner}>
          {status === "success" ? (
            <div className={s.success}>
              <svg
                className={s.check}
                width="56"
                height="56"
                viewBox="0 0 56 56"
                aria-hidden="true"
              >
                <circle cx="28" cy="28" r="26" fill="none" strokeWidth="1.6" />
                <path d="M16 29 L24 37 L41 18" fill="none" strokeWidth="2.4" />
              </svg>
              <p className={`display ${s.successTitle}`}>Got it.</p>
              <p className={s.successBody}>
                We&rsquo;ll come back to you within one business day with something
                real.
              </p>
              <button
                type="button"
                className={s.homeLink}
                onClick={() => navigate("/")}
              >
                Back to the homepage
              </button>
            </div>
          ) : (
            <>
              <p className={`display ${s.title}`}>{intro.title}</p>
              <p className={s.intro}>{intro.body}</p>

              <form className={s.form} onSubmit={onSubmit}>
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className={s.hp}
                  value={values.company ?? ""}
                  onChange={(e) => setField("company", e.target.value)}
                />

                {/* Founder's revision list item 9 (15 Sept): "Send an enquiry
                    should have its own form" — the "general" topic reached from
                    Closing's "Send an Enquiry" and the Footer CTA. A visitor who
                    clicked that button has already said what they want; a
                    dropdown inviting them to reclassify themselves is exactly
                    the "one generic form with a selector" problem ENQUIRY_INTRO's
                    own comment above complains about. Every other topic still
                    reaches this page with the selector intact, so a visitor who
                    landed on "group" or "service" (or "academy", which keeps its
                    UNLISTED_TOPIC_LABELS fallback above) can still switch. */}
                {/* A SELECT WITH ONE OPTION IS NOT A CHOICE. Merging the
                    group/event form into Services on 16 Sept left
                    ENQUIRY_TOPICS with a single entry, so a visitor on the
                    Services form saw a dropdown they could open, read, and
                    close again having changed nothing. It is only worth
                    rendering when there is somewhere else to go: that means
                    more than one selectable topic, or an unlisted topic like
                    Academy that needs its own option rendered so it can
                    switch AWAY (see UNLISTED_TOPIC_LABELS above). If the
                    client later adds a second topic this reappears on its
                    own, with no change here. */}
                {topic !== "general" && switchableTopicCount > 1 && (
                  <label className={s.field}>
                    <span className={s.label}>What&rsquo;s this about</span>
                    <span className={s.selectWrap}>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as EnquiryTopic)}
                      >
                        {!ENQUIRY_TOPICS.some((t) => t.value === topic) &&
                          UNLISTED_TOPIC_LABELS[topic] && (
                            <option value={topic}>{UNLISTED_TOPIC_LABELS[topic]}</option>
                          )}
                        {ENQUIRY_TOPICS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                )}

                <div className={s.row}>
                  <label className={s.field}>
                    <span className={s.label}>Name</span>
                    <input
                      type="text"
                      required
                      value={values.name ?? ""}
                      onChange={(e) => setField("name", e.target.value)}
                    />
                  </label>
                  <label className={s.field}>
                    <span className={s.label}>Email</span>
                    <input
                      type="email"
                      required
                      value={values.email ?? ""}
                      onChange={(e) => setField("email", e.target.value)}
                    />
                  </label>
                </div>

                <label className={s.field}>
                  <span className={s.label}>Phone (optional)</span>
                  <input
                    type="tel"
                    value={values.phone ?? ""}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </label>

                {fields.map((f) => (
                  <Fragment key={f.key}>
                    {f.type === "daterange" ? (
                      <label className={s.field}>
                        <DateRangeField
                          label={f.label}
                          value={values[f.key] ?? ""}
                          onChange={(v) => setField(f.key, v)}
                        />
                      </label>
                    ) : f.type === "select" ? (
                      <label className={s.field}>
                        <span className={s.label}>
                          {f.label}
                          {/* `required` — 18 Sept, "on every form enforce
                              validation." Reads lib/content.ts's own flag,
                              the same one app/api/enquiry/route.ts now
                              checks server-side, so a field that stops a
                              visitor here stops a direct API request too. */}
                          {f.required && <span className={s.req}> *</span>}
                        </span>
                        <span className={s.selectWrap}>
                          <select
                            required={f.required}
                            value={values[f.key] ?? ""}
                            onChange={(e) => setField(f.key, e.target.value)}
                          >
                            <option value="" disabled>
                              Choose one
                            </option>
                            {f.options.map((o) => (
                              <option key={o} value={o}>
                                {o}
                              </option>
                            ))}
                          </select>
                        </span>
                      </label>
                    ) : (
                      <label className={s.field}>
                        <span className={s.label}>
                          {f.label}
                          {f.required && <span className={s.req}> *</span>}
                        </span>
                        <input
                          type="text"
                          required={f.required}
                          placeholder={f.placeholder}
                          value={values[f.key] ?? ""}
                          onChange={(e) => setField(f.key, e.target.value)}
                        />
                      </label>
                    )}
                  </Fragment>
                ))}

                <label className={s.field}>
                  <span className={s.label}>Tell us more</span>
                  <textarea
                    rows={4}
                    value={values.message ?? ""}
                    onChange={(e) => setField("message", e.target.value)}
                  />
                </label>

                {error && <p className={s.error}>{error}</p>}

                <button
                  type="submit"
                  className={s.submit}
                  disabled={status === "submitting"}
                >
                  {status === "submitting" ? "Sending…" : "Send"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
