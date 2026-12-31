"use client";

import { PRIVACY_PATH, TERMS_PATH } from "@/data/gpt_legal";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE_CONTACT, SITE_SOCIALS } from "@/data/gpt_siteContact";
import styles from "./gpt_ClosingInvitation.module.css";
import CampaignGlyph from "./gpt_CampaignGlyph";
import TransitionLink from "./gpt_TransitionLink";
import NewsletterField from "./gpt_NewsletterField";
import { CookieSettingsButton } from "./gpt_CookieConsent";

function SocialGlyph({ name }: { name: typeof SITE_SOCIALS[number]["glyph"] }) {
  return <svg viewBox="0 0 26 26" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    {name === "instagram" && <><rect x="3" y="3" width="20" height="20" /><circle cx="13" cy="13" r="5.4" /><rect x="16.4" y="6" width="2.3" height="2.3" fill="currentColor" stroke="none" /></>}
    {name === "facebook" && <g fill="currentColor" stroke="none"><rect x="11" y="4" width="8" height="4" /><rect x="11" y="6" width="4" height="17" /><rect x="7" y="12" width="10" height="3.4" /></g>}
    {name === "linkedin" && <g fill="currentColor" stroke="none"><rect x="5.6" y="9" width="3.2" height="3.2" /><rect x="5.6" y="14" width="3.2" height="9" /><rect x="12.5" y="14" width="10.2" height="3.2" /><rect x="12.5" y="14" width="3.2" height="9" /><rect x="19.5" y="17" width="3.2" height="6" /></g>}
    {name === "youtube" && <><rect x="3" y="6" width="20" height="14" /><path d="m11 9.5 6 3.5-6 3.5Z" fill="currentColor" stroke="none" /></>}
  </svg>;
}

/** A plain heading on wider screens; on phones the heading opens and closes its links. */
function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <div className={styles.group} data-open={open || undefined}>
    <h2>
      <span>{title}</span>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{title}</button>
    </h2>
    <ul id={id}>{children}</ul>
  </div>;
}

export default function SiteFooter({ homePage = true, enquiryHref, topHref = "#gpt-campaign-main" }: { homePage?: boolean; enquiryHref?: string; topHref?: string } = {}) {
  const rootRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const parts = root.querySelectorAll("[data-footer-rise]");
        const mark = root.querySelector("[data-footer-mark]");
        const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 94%", once: true } });
        timeline.fromTo(parts, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .65, stagger: .055, ease: "power4.out" }, 0);
        timeline.fromTo(mark, { scale: .97, opacity: 0 }, { scale: 1, opacity: .24, duration: .9, ease: "power3.out" }, 0);
      });
      return () => media.revert();
    }, root);
    return () => context.revert();
  }, []);

  function backToTop(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
    document.querySelector<HTMLAnchorElement>(".gpt-brand, #gpt-campaign-brand-link, #gpt-trips-home")?.focus({ preventScroll: true });
  }

  return (
    <footer id="footer" className={styles.footer} ref={rootRef} aria-label="Top Nomads footer">
      <img className={styles.footerMark} data-footer-mark src="/brand/gpt_mark_color.png" alt="" width={512} height={512} loading="lazy" aria-hidden="true" />
      <div className={styles.footerInner}>
          <ul className={styles.socials} aria-label="Follow Top Nomads">
            {SITE_SOCIALS.map((social) => <li key={social.name} data-footer-rise>
              <a className={styles.socialRow} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.name} (opens a new tab)`}>
                <span className={styles.socialBadge}><SocialGlyph name={social.glyph} /></span>
                <span className={styles.socialLabel}>{social.name}</span>
                <span className={styles.socialArrow}><CampaignGlyph name="arrow-up-right" size={18} /></span>
              </a>
            </li>)}
          </ul>
          <nav className={styles.sitemap} aria-label="Footer sitemap" data-footer-rise>
            <FooterGroup title="Trips">
              <li><TransitionLink id={homePage ? "gpt-footer-trips" : "gpt-footer-current-trips"} href="/campaigns">Browse trips</TransitionLink></li>
              <li><a href={homePage ? "#campaign-spotlights" : "/#campaign-spotlights"}>Active campaigns</a></li>
            </FooterGroup>
            <FooterGroup title="Travel services">
              <li><TransitionLink id="gpt-footer-visa" href="/services/visa-assistance">Visa assistance</TransitionLink></li>
              <li><TransitionLink id="gpt-footer-tours" href="/tours">African &amp; Asian Tours</TransitionLink></li>
              <li><TransitionLink id="gpt-footer-complete" href="/services/travel-concierge">Complete trips</TransitionLink></li>
              <li><TransitionLink id="gpt-footer-services" href="/services">All travel services</TransitionLink></li>
            </FooterGroup>
            <FooterGroup title="Our standard">
              {!homePage && <li><TransitionLink id="gpt-campaign-footer-home" href="/">Home</TransitionLink></li>}
              <li><a href={homePage ? "#top-nomad-standard" : "/#top-nomad-standard"}>How we work</a></li>
            </FooterGroup>
            <FooterGroup title="Contact">
              <li><a href={`mailto:${SITE_CONTACT.email}`}>Email us</a></li>
              <li>{enquiryHref
                ? <a href={enquiryHref} target="_blank" rel="noopener noreferrer" aria-label="Plan a trip (opens in a new tab)">Plan a trip</a>
                : <TransitionLink id="gpt_plan_footer_cta" href={SITE_CONTACT.planHref}>Enquire</TransitionLink>}
              </li>
            </FooterGroup>
            <FooterGroup title="Legal">
              <li><TransitionLink href={PRIVACY_PATH}>Privacy Policy</TransitionLink></li>
              <li><TransitionLink href={TERMS_PATH}>Terms and Conditions</TransitionLink></li>
              <li><CookieSettingsButton /></li>
            </FooterGroup>
          </nav>
          <div className={styles.newsletter} data-footer-rise>
            <h2>Hear from us, without starting an enquiry.</h2>
            <p>Travel news and future departures. No commitment.</p>
            <NewsletterField />
            <a className={styles.newsletterLink} href="https://www.google.com/preferences/favorites?q=topnomads.com" target="_blank" rel="noopener noreferrer">Add Top Nomads to favorites on Google</a>
          </div>
        <div className={styles.footerBottom}>
          <p data-footer-rise>RC 8835619 · 47 Danaturu Crescent, Garki Mall</p>
          <p data-footer-rise>Top Nomads © {new Date().getFullYear()}. Handled, not booked.</p>
          <a data-footer-rise href={homePage ? "#top" : topHref} onClick={backToTop}>Back to the top <CampaignGlyph name="arrow-up" size={15} /></a>
        </div>
      </div>
    </footer>
  );
}
