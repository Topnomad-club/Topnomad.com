"use client";

import { useEffect, useState } from "react";
import { TransitionLink } from "@/components/page-transition/TransitionLink";
import { readCampaignReturn } from "../gpt_trips/gpt_navigationReturn";
import styles from "./gpt_CampaignSalesPage.module.css";

export function CampaignBackLink({ slug }: { slug: string }) {
  // Deterministic first render, also a useful native link when scripts are unavailable.
  const [href, setHref] = useState("/campaigns");
  useEffect(() => {
    setHref(readCampaignReturn(`/campaigns/${slug}`)?.href ?? "/campaigns");
  }, [slug]);
  const label = href === "/" || href.startsWith("/#") || href.startsWith("/?")
    ? "Back to your place on the homepage" : href.split(/[?#]/)[0] === "/campaigns"
      ? "Back to your trips" : "Back to the previous page";
  return <TransitionLink id="gpt-campaign-back" className={styles.backLink} href={href} returnToSource aria-label={label}>
    <span className={styles.backIcon} aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 12H4m6-6-6 6 6 6" /></svg></span>
    <span>Back</span>
  </TransitionLink>;
}
