import { APPLY_BOOKING_URL, START } from "@/lib/content";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { track } from "@/components/analytics/Analytics";
import s from "./Calendly.module.css";

/* CALENDLY — A LINK, NOT AN EMBED. Client, 18 Sept: "the calendar view is
   broken, just make it a button that links to Calendly."

   This used to be an inline widget: a reserved 630px panel, a lazily
   loaded third-party script, an IntersectionObserver, an 8-second failure
   deadline, and a fallback link for when any of that didn't come together —
   a lot of machinery for what the client experienced as a broken calendar
   view. All of it is gone. `APPLY_BOOKING_URL` (lib/content.ts) is the same
   real, client-confirmed link ApplyPage.tsx already sends a qualified
   applicant to; this button sends anyone straight there in Calendly's own
   full-page booking flow, which is the interface Calendly actually
   maintains and the one guaranteed to render correctly, on any device,
   with none of this site's own code able to break it.

   PLACEMENT — a UI/UX call, not just a code simplification. This used to be
   its own block below the primary CTA: a heading, a body line, a note, then
   a 630px panel — a lot of visual weight for a secondary path. A visitor
   choosing between "fill a form" and "book a call directly" is making ONE
   decision with two answers, and the two answers now sit as a pair inside
   Closing's existing `.acts` row: same row, same button anatomy
   (MagneticButton's rest/hover/press states, same as every other control on
   the page), same size — but outlined rather than filled, so the eye still
   finds "Send an Enquiry" first without the second option reading as an
   afterthought bolted on beneath it. The reassurance note ("Complimentary,
   30 minutes") sits directly under the row, doing the same job a caption
   under a form field does: it answers the hesitation ("is this a sales
   call, is it long, is it free") right where the decision is being made,
   instead of three lines above it where dead-widget-days that answer had
   nothing to attach to.

   OPENS IN A NEW TAB (target="_blank"), because it hands the visitor
   entirely off this site to Calendly's booking flow — losing this page's
   scroll position and half-filled state to a full navigation would be a
   worse outcome than a second tab. `rel="noreferrer"` is the standard
   pairing for an external `target="_blank"` link, closing the
   `window.opener` access a blank-target link would otherwise hand the
   destination.

   GA4 — reuses the site's one `cta_click` event with a location of its own
   ("closing_calendly") so it is visible as a separate row from Closing's
   primary CTA rather than folded into it; see components/analytics/
   Analytics.tsx for the full three-event account this belongs to. */
export function Calendly() {
  return (
    <MagneticButton
      as="a"
      href={APPLY_BOOKING_URL}
      target="_blank"
      rel="noreferrer"
      className={s.ghost}
      onClick={() => track("cta_click", { location: "closing_calendly" })}
    >
      {START.calendly.title}
    </MagneticButton>
  );
}
