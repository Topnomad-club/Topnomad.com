"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { EnquiryTopic } from "@/lib/content";
import { usePageTransition } from "@/components/page-transition/PageTransition";

/* ==========================================================================
   THE ENQUIRY SYSTEM — one destination behind every button on the page.

   THIS WAS A MODAL. The client's note, 25 Aug: a form this substantial has
   no business popping up over the page it interrupts, and every button
   opening what reads as "the same form" undersold that the fields genuinely
   differ by topic. `/enquire` is now a real page — see app/enquire/ and
   EnquiryPage.tsx — carrying the site's own nav and footer like every other
   page would.

   THE CALL SITE DID NOT CHANGE. Every button on the page still calls
   `useEnquiry().open({ topic, prefill })` exactly as it did when this opened
   a modal — only what `open` DOES changed: it now builds the topic (and any
   prefill, like which tour) into the URL and routes there through the
   page's own branded transition, rather than setting local overlay state.
   That is what keeps twelve button call sites untouched by what was, for
   them, an implementation detail. */

export type EnquiryOpenOptions = {
  topic: EnquiryTopic;
  prefill?: Record<string, string>;
};

type Ctx = { open: (opts: EnquiryOpenOptions) => void };

const EnquiryContext = createContext<Ctx>({ open: () => {} });

export const useEnquiry = () => useContext(EnquiryContext);

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const { navigate } = usePageTransition();

  const open = useCallback(
    ({ topic, prefill }: EnquiryOpenOptions) => {
      const params = new URLSearchParams({ topic, ...prefill });
      navigate(`/enquire?${params.toString()}`);
    },
    [navigate]
  );

  return <EnquiryContext.Provider value={{ open }}>{children}</EnquiryContext.Provider>;
}
