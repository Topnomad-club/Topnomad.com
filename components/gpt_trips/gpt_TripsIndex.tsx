"use client";

import Image from "next/image";
import posthog from "posthog-js";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { campaigns, featuredCampaigns } from "../gpt_campaign_sales/gpt_salesCampaigns";
import { Money, useCurrencyPricing } from "@/components/gpt_currency/gpt_Currency";
import { baseBudget, displayBudget, formatPrice, currencyDigits, convertedAmount } from "@/data/gpt_currency";
import { APPLY_BUDGETS } from "@/data/gpt_enquiryOptions";
import { CHINA_CAMPAIGN } from "@/data/gpt_campaigns";
import { applyUrl } from "../gpt_campaign_sales/gpt_salesCampaigns";
import { CampaignMotion } from "../gpt_campaign_sales/gpt_CampaignMotion";
import TransitionLink from "../gpt_TransitionLink";
import CampaignGlyph from "../gpt_CampaignGlyph";
import { usePageTransition } from "../gpt_PageTransitionProvider";
import Footer from "../gpt_SiteFooter";
import Nav from "./gpt_SiteNav";
import { ALL_COUNTRIES, EMPTY_TRIP_FILTERS, TRIP_COUNTRIES, TRIP_REGIONS, filterTrips, parseTripFilters, tripBudgetError, tripEnquiryCountries, tripFilterParams, type TripFilters } from "./gpt_tripCatalogue";
import styles from "./gpt_TripsIndex.module.css";
import { observeTripCards } from "./gpt_cardReveal";
import { readTripsReturn } from "./gpt_tripsReturn";

const FEATURED_INTERVAL = 3000;
const cardSizes = "(max-width: 700px) 45vw, 30vw";

function Arrow() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>; }
function SearchIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>; }

function FilterFields({ value, change, pick = change, prefix }: { value: TripFilters; change: (next: TripFilters) => void; pick?: (next: TripFilters) => void; prefix: string }) {
  const pricing = useCurrencyPricing();
  const step = String(10 ** -currencyDigits(pricing.currency));
  const toggle = (field: "countries" | "regions", item: string, checked: boolean) => pick({ ...value, [field]: checked ? [...value[field], item] : value[field].filter((entry) => entry !== item) });
  return <div className={styles.filterFields}>
    <fieldset><legend>Country</legend><div className={styles.checks}>
      {TRIP_COUNTRIES.map((country) => <label key={country}><input type="checkbox" name="country" value={country} checked={value.countries.includes(country)} onChange={(event) => toggle("countries", country, event.target.checked)} />{country}</label>)}
      {value.countries.filter((country) => !TRIP_COUNTRIES.includes(country)).map((country) => <label key={country}><input type="checkbox" name="country" value={country} checked onChange={() => toggle("countries", country, false)} />{country}</label>)}
    </div>
    <label className={styles.otherCountry} htmlFor={`${prefix}-other-country`}>Somewhere else?
      <select id={`${prefix}-other-country`} value="" onChange={(event) => { if (event.target.value && !value.countries.includes(event.target.value)) toggle("countries", event.target.value, true); }}>
        <option value="">Choose any country</option>
        {ALL_COUNTRIES.filter((country) => !TRIP_COUNTRIES.includes(country)).map((country) => <option key={country} value={country}>{country}</option>)}
      </select>
    </label></fieldset>
    <fieldset><legend>Region</legend><div className={styles.checks}>
      {TRIP_REGIONS.map((region) => <label key={region}><input type="checkbox" name="region" value={region} checked={value.regions.includes(region)} onChange={(event) => toggle("regions", region, event.target.checked)} />{region}</label>)}
    </div></fieldset>
    <fieldset className={styles.budget} disabled={pricing.ngnRate === null}><legend>Budget per person</legend><p>Full package price per person.{pricing.ngnRate === null && " Budget filtering is temporarily unavailable."}</p>
      <input type="hidden" name="budgetCurrency" value={pricing.currency} />
      <div className={styles.tiers} role="group" aria-label="Budget tier">
        {APPLY_BUDGETS.filter((tier) => "tier" in tier).map((tier) => {
          const toLocal = (usd: number | null) => usd === null ? "" : String(Math.round(convertedAmount(usd, "USD", pricing) ?? 0));
          return <button type="button" key={tier.value} disabled={pricing.usdRate === null}
            onClick={() => pick({ ...value, min: toLocal(tier.minUsd), max: toLocal(tier.maxUsd) })}>
            {"tier" in tier ? tier.tier : ""}<small>{tier.minUsd === null ? "" : formatPrice(tier.minUsd, pricing, "USD")}{tier.maxUsd === null ? "+" : ` to ${formatPrice(tier.maxUsd, pricing, "USD")}`}</small>
          </button>;
        })}
      </div>
      <label htmlFor={`${prefix}-budget-range`}>Maximum budget ({pricing.currency})
        <input id={`${prefix}-budget-range`} type="range" min="0" max={Math.ceil(convertedAmount(20_000, "USD", pricing) ?? 26_000_000)} step="1" value={Math.min(Number(value.max || convertedAmount(20_000, "USD", pricing) || 26_000_000), Math.ceil(convertedAmount(20_000, "USD", pricing) ?? 26_000_000))} onChange={(event) => pick({ ...value, max: event.target.value })} aria-valuetext={value.max ? formatPrice(Number(value.max), { ...pricing, ngnRate: 1 }) : "No maximum"} />
      </label>
      <div><label htmlFor={`${prefix}-min`}>Minimum ({pricing.currency})<input id={`${prefix}-min`} name="min" type="number" min="0" max="999999999999" step={step} inputMode="decimal" value={value.min} onChange={(event) => change({ ...value, min: event.target.value })} /></label>
      <label htmlFor={`${prefix}-max`}>Maximum ({pricing.currency})<input id={`${prefix}-max`} name="max" type="number" min="0" max="999999999999" step={step} inputMode="decimal" value={value.max} onChange={(event) => change({ ...value, max: event.target.value })} /></label></div>
    </fieldset>
  </div>;
}

export default function TripsIndex({ initialFilters }: { initialFilters: TripFilters }) {
  const pricing = useCurrencyPricing();
  const localDraft = useCallback((value: TripFilters) => ({ ...value, min: displayBudget(value.min, pricing), max: displayBudget(value.max, pricing) }), [pricing]);
  const { transitioning } = usePageTransition();
  const [{ index: featuredIndex, previous: previousFeatured, animate: animateFeatured, direction: featuredDirection }, setFeatured] = useState({
    index: 0, previous: -1, animate: false, direction: 1,
  });
  const [rotationPaused, setRotationPaused] = useState(false);
  const [featuredFocus, setFeaturedFocus] = useState(false);
  const [featuredVisible, setFeaturedVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const featuredRef = useRef<HTMLDivElement>(null);
  const featured = featuredCampaigns[featuredIndex];
  const changeFeatured = useCallback((direction: number, animate: boolean) => {
    setFeatured(({ index }) => ({
      index: (index + direction + featuredCampaigns.length) % featuredCampaigns.length,
      previous: index,
      animate,
      direction,
    }));
  }, []);
  const [filters, setFilters] = useState(initialFilters);
  const [draft, setDraft] = useState(() => localDraft(initialFilters));
  const [search, setSearch] = useState(initialFilters.q);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(tripBudgetError(initialFilters));
  const dialog = useRef<HTMLDialogElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const resultsRef = useRef<HTMLUListElement>(null);
  const revealedCards = useRef(new Set<string>());
  const mounted = useRef(false);
  const results = filterTrips(filters, campaigns, pricing);
  const enquiryCountries = tripEnquiryCountries(filters);
  const activeCount = filters.countries.length + filters.regions.length + Number(Boolean(filters.min || filters.max));
  const signature = tripFilterParams(filters).toString();
  useEffect(() => {
    const source = readTripsReturn()?.selector;
    const index = featuredCampaigns.findIndex(trip => source?.includes(`-featured-${trip.slug}`));
    if (index >= 0) setFeatured({ index, previous: -1, animate: false, direction: 1 });
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);
    const stage = featuredRef.current;
    const observer = stage && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => setFeaturedVisible(entry.intersectionRatio >= .35), { threshold: .35 })
      : null;
    if (stage && observer) observer.observe(stage);
    return () => {
      motion.removeEventListener("change", syncMotion);
      observer?.disconnect();
    };
  }, []);

  // Deliberately not paused by hover. Pointing at a trip is not a request to
  // stop it, and the visible pause button plus keyboard-focus pause already
  // satisfy WCAG 2.2.2 for moving content.
  const rotating = featuredVisible && !rotationPaused && !featuredFocus && !reducedMotion && !transitioning;
  useEffect(() => {
    if (!rotating) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => changeFeatured(1, true), FEATURED_INTERVAL);
      }
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      document.removeEventListener("visibilitychange", schedule);
      window.clearTimeout(timer);
    };
  }, [changeFeatured, featuredIndex, rotating]);

  // Waits for typing and slider movement to settle. Search text is never sent.
  const filterCapture = useRef(0);
  useEffect(() => () => window.clearTimeout(filterCapture.current), []);
  const commit = useCallback((next: TripFilters, replace = false, record = true) => {
    const clean = parseTripFilters(tripFilterParams(next));
    setFilters(clean); setDraft(localDraft(clean)); setSearch(clean.q); setError("");
    const query = tripFilterParams(clean).toString();
    const url = `/campaigns${query ? `?${query}` : ""}${window.location.hash}`;
    if (window.location.pathname + window.location.search + window.location.hash !== url) {
      window.history[replace ? "replaceState" : "pushState"](window.history.state, "", url);
      if (record) {
        window.clearTimeout(filterCapture.current);
        filterCapture.current = window.setTimeout(() => posthog.capture("trips_filtered", {
          has_search: Boolean(clean.q),
          countries: clean.countries.filter((country) => ALL_COUNTRIES.includes(country)),
          regions: clean.regions.filter((region) => (TRIP_REGIONS as readonly string[]).includes(region)),
          has_budget: Boolean(clean.min || clean.max),
          sort: clean.sort,
          result_count: filterTrips(clean, campaigns, pricing).length,
        }), 1000);
      }
    }
  }, [localDraft, pricing]);

  useEffect(() => {
    setReady(true);
    // Normalize a native GET's local budget once, before any history traversal.
    if (new URLSearchParams(window.location.search).has("budgetCurrency")) commit(initialFilters, true, false);
    const pop = () => {
      if (window.location.pathname !== "/campaigns") return;
      const next = parseTripFilters(new URLSearchParams(window.location.search));
      setFilters(next); setDraft(localDraft(next)); setSearch(next.q); setError("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [localDraft, commit, initialFilters]);

  useEffect(() => {
    if (search === filters.q) return;
    const timer = window.setTimeout(() => commit({ ...filters, q: search }, true), 220);
    return () => window.clearTimeout(timer);
  }, [search, filters, commit]);

  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    // A filtered result count changes the footer's native document position.
    let alive = true;
    void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => { if (alive) ScrollTrigger.refresh(); });
    return () => { alive = false; };
  }, [signature]);

  useEffect(() => {
    if (!resultsRef.current) return;
    return observeTripCards(resultsRef.current, revealedCards.current);
  }, [signature]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = tripBudgetError(draft);
    if (issue) { setError(issue); return; }
    commit({ ...draft, q: search, min: baseBudget(draft.min, pricing), max: baseBudget(draft.max, pricing) });
    if (details.current) details.current.open = false;
    dialog.current?.close();
  }

  const actionLinks = (slug: string, prefix: string) => <div className={styles.actions}>
    <TransitionLink className={styles.primary} id={`gpt-trip-${prefix}-${slug}`} href={`/campaigns/${slug}`}>View trip <Arrow /></TransitionLink>
    <TransitionLink className={styles.secondary} id={`gpt-trip-gallery-${prefix}-${slug}`} href={`/campaigns/${slug}/gallery`}>Explore gallery <Arrow /></TransitionLink>
  </div>;
  const updateFilters = (next: TripFilters) => {
    setDraft(next);
    const issue = tripBudgetError(next);
    setError(issue);
    if (!issue) commit({ ...next, q: search, min: baseBudget(next.min, pricing), max: baseBudget(next.max, pricing) }, true);
  };
  const filterForm = (prefix: string) => <form action="/campaigns" method="get" onSubmit={apply}>
    <input type="hidden" name="q" value={search} /><input type="hidden" name="sort" value={filters.sort} />
    <FilterFields value={draft} change={updateFilters} prefix={prefix} pick={updateFilters} />
    {error && <p className={styles.error} role="alert">{error}</p>}
    <div className={styles.filterActions}><button type="button" onClick={() => { const next = { ...EMPTY_TRIP_FILTERS, q: search, sort: filters.sort }; setDraft(next); setError(""); commit(next); }}>Clear filters</button>{!ready ? <button className={styles.primary} type="submit">Show trips</button> : !prefix.includes("desktop") ? <button className={styles.primary} type="button" disabled={Boolean(error)} onClick={() => dialog.current?.close()}>Done</button> : null}</div>
  </form>;

  return <>
    <CampaignMotion>
    <main id="gpt-trips-main" className={styles.page} data-trips-ready={ready ? "true" : "false"}>
      {/* The site menu, as on the homepage and the form: one header across the whole site (founder, 30 Nov 2026). */}
      <div className={styles.navWrap}><Nav /></div>
      <section className={styles.featured} aria-labelledby="gpt-trips-heading">
        <div className={styles.intro}>
          <div className={styles.introLead}>
            <h1 id="gpt-trips-heading" tabIndex={-1} data-campaign-display>Trips worth making.</h1>
            <p data-campaign-copy>Considered journeys. The details, handled.</p>
          </div>
          <p className={styles.audience}>Top Nomads is a tourism concierge. One team plans your trip, handles the visa, books your flights, stays, tours and transfers, and stays reachable while you travel. Wherever you are booking from.</p>
        </div>
        <div className={styles.featuredBody} ref={featuredRef} role="region" aria-roledescription="carousel" aria-label="Featured trips"
          onFocusCapture={(event) => setFeaturedFocus(!(event.target as HTMLElement).hasAttribute("data-featured-rotation"))}
          onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFeaturedFocus(false); }}>
          <div className={styles.featureControls} role="group" aria-label="Featured trip navigation">
            {ready && !reducedMotion && <button data-featured-rotation type="button" aria-label={rotationPaused ? "Play featured trips" : "Pause featured trips"} onClick={() => setRotationPaused(paused => !paused)}>
              <CampaignGlyph name={rotationPaused ? "play" : "pause"} />
            </button>}
            <button className={styles.previousFeatured} type="button" aria-label="Previous featured trip" aria-controls="gpt-featured-trip" onClick={(event) => changeFeatured(-1, event.detail > 0)}><Arrow /></button>
            <button type="button" aria-label="Next featured trip" aria-controls="gpt-featured-trip" onClick={(event) => changeFeatured(1, event.detail > 0)}><Arrow /></button>
          </div>
          <div className={styles.featuredPhoto} data-featured-animated={animateFeatured || undefined} data-featured-direction={featuredDirection < 0 ? "back" : "forward"}>
            {featuredCampaigns.map(({ slug, hero }, index) => (
              <div key={slug} className={styles.featuredSlide}
                data-featured-slide={index === featuredIndex ? "current" : index === previousFeatured && animateFeatured ? "previous" : undefined}
                aria-hidden={index !== featuredIndex}>
                <Image src={hero.src} alt={hero.alt} fill preload={index === 0} sizes="(max-width: 700px) 100vw, 62vw" quality={82} />
              </div>
            ))}
          </div>
          <div className={styles.featuredCopy} id="gpt-featured-trip" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
            <p className={styles.featureLabel}>Featured trips</p>
            <h2>{featured.title}</h2>
            <p className={styles.date}>{featured.dateLabel}</p>
            <p className={styles.promise}>{featured.promise}</p>
            <p className={styles.description}>{featured.introduction}</p>
            <p className={styles.price}><strong><Money amount={featured.price} /></strong><span>{featured.priceBasis ?? "per person"}</span></p>
            <p className={styles.availability}>Exact dates and availability on request.</p>
            {actionLinks(featured.slug, "featured")}
          </div>
        </div>
      </section>

      <section className={styles.catalogue} id="gpt-trip-catalogue" aria-labelledby="gpt-trips-catalogue-heading">
        <div className={styles.catalogueHeading}><h2 id="gpt-trips-catalogue-heading">Find your next journey.</h2><a className={styles.chinaJump} href="#gpt-china-catalogue">China travel services <CampaignGlyph name="arrow-down" size={16} /></a></div>
        <div className={styles.toolbar}>
          <form className={styles.search} action="/campaigns" method="get" role="search" onSubmit={(event) => { event.preventDefault(); commit({ ...filters, q: search }); }}>
            <SearchIcon /><label className={styles.srOnly} htmlFor="gpt-trip-search">Search trips by destination or country</label>
            <input id="gpt-trip-search" type="search" name="q" placeholder="Search trips" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={120} />
            {filters.countries.map((country) => <input key={country} type="hidden" name="country" value={country} />)}
            {filters.regions.map((region) => <input key={region} type="hidden" name="region" value={region} />)}
            <input type="hidden" name="sort" value={filters.sort} /><input type="hidden" name="min" value={filters.min} /><input type="hidden" name="max" value={filters.max} />
            <button type="submit" aria-label="Search trips"><Arrow /></button>
          </form>
          <details ref={details} className={styles.filterDetails}><summary>Country, region & budget{activeCount ? ` (${activeCount})` : ""}</summary><div className={styles.filterPopover}>{filterForm("gpt-desktop-filter")}</div></details>
          <button ref={filterButton} type="button" className={styles.mobileFilters} onClick={() => { setDraft(localDraft(filters)); setError(""); dialog.current?.showModal(); }} aria-haspopup="dialog" aria-controls="gpt-trip-filter-dialog">Filters{activeCount ? ` (${activeCount})` : ""}</button>
          <form className={styles.sort} action="/campaigns" method="get" onSubmit={(event) => { event.preventDefault(); commit(filters); }}>
            <input type="hidden" name="q" value={filters.q} /><input type="hidden" name="min" value={filters.min} /><input type="hidden" name="max" value={filters.max} />
            {filters.countries.map((country) => <input key={country} type="hidden" name="country" value={country} />)}{filters.regions.map((region) => <input key={region} type="hidden" name="region" value={region} />)}
            <label htmlFor="gpt-trip-sort">Sort<span className={styles.srOnly}> trips</span></label><select id="gpt-trip-sort" name="sort" value={filters.sort} onChange={(event) => commit({ ...filters, sort: event.target.value as TripFilters["sort"] })}><option value="recommended">Featured first</option><option value="month">Departure month</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><button className={styles.sortApply} type="submit" aria-label="Apply sort"><Arrow /></button>
          </form>
        </div>
        <div className={styles.resultMeta}>
          <div className={styles.chips}>
            {filters.q && <button type="button" onClick={() => commit({ ...filters, q: "" })}>Search: {filters.q}<span aria-hidden="true"><CampaignGlyph name="close" size={14} /></span><span className={styles.srOnly}> Remove search</span></button>}
            {filters.countries.map((country) => <button type="button" key={country} onClick={() => commit({ ...filters, countries: filters.countries.filter((entry) => entry !== country) })}>{country}<span aria-hidden="true"><CampaignGlyph name="close" size={14} /></span><span className={styles.srOnly}> Remove country</span></button>)}
            {filters.regions.map((region) => <button type="button" key={region} onClick={() => commit({ ...filters, regions: filters.regions.filter((entry) => entry !== region) })}>{region}<span aria-hidden="true"><CampaignGlyph name="close" size={14} /></span><span className={styles.srOnly}> Remove region</span></button>)}
            {(filters.min || filters.max) && <button type="button" onClick={() => commit({ ...filters, min: "", max: "" })}>Budget: {filters.min ? formatPrice(Number(filters.min), pricing) : "Any"} to {filters.max ? formatPrice(Number(filters.max), pricing) : "any"}<span aria-hidden="true"><CampaignGlyph name="close" size={14} /></span><span className={styles.srOnly}> Remove budget</span></button>}
            {(activeCount > 0 || filters.q) && <a href="/campaigns#gpt-trip-catalogue" onClick={(event) => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); commit(EMPTY_TRIP_FILTERS); }}>Clear filters</a>}
          </div>
          <p role="status" aria-live="polite" aria-atomic="true">{results.length} {results.length === 1 ? "trip" : "trips"} found</p>
        </div>
        {tripBudgetError(filters) && <p className={styles.error} role="alert">{tripBudgetError(filters)} Open filters to change your budget.</p>}
        <ul className={styles.grid} ref={resultsRef} aria-label="Available trip packages">
          {results.map((trip) => <li key={trip.slug} data-trip-card={trip.slug}><article>
            <div className={styles.tripPhoto}><Image src={trip.hero.src} alt={trip.hero.alt} fill sizes={cardSizes} quality={78} /></div>
            <h3>{trip.title}</h3><p className={styles.cardDate}>{trip.dateLabel}</p><p className={styles.cardPromise}>{trip.days} days</p>
            <p className={styles.cardPrice}><strong><Money amount={trip.price} /></strong><span>{trip.priceBasis ?? "per person"}</span></p>
            {actionLinks(trip.slug, "catalogue")}
          </article></li>)}
        </ul>
        {!results.length && <div className={styles.empty}>
          <SearchIcon /><h3>{enquiryCountries.length ? `No promo trip to ${enquiryCountries.join(", ")} yet.` : filters.regions.length ? `No promo trip in ${filters.regions.join(", ")} yet.` : "No promo trip matches that yet."}</h3>
          <p>We plan trips anywhere. Tell us where you want to go, and your concierge will quote it for you.</p>
          <a id="gpt-trips-no-results-plan" className={styles.primary} href={`${applyUrl(enquiryCountries.length ? `A trip to ${enquiryCountries.join(", ")}` : filters.regions.length ? `A trip in ${filters.regions.join(", ")}` : filters.q ? `A trip: ${filters.q}` : "A custom trip")}${enquiryCountries.map((country) => `&dest=${encodeURIComponent(country)}`).join("")}`}>Plan your trip{enquiryCountries.length ? ` to ${enquiryCountries.join(", ")}` : ""}</a>
          <a href="/campaigns#gpt-trip-catalogue" onClick={(event) => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); commit(EMPTY_TRIP_FILTERS); }}>Clear filters</a>
        </div>}
        {results.length > 0 && (() => {
          const uncovered = filters.countries.filter((country) => !results.some((trip) => trip.countries?.includes(country)));
          return uncovered.length > 0 && <p className={styles.uncovered}>No promo trip to {uncovered.join(", ")} yet. <a href={`${applyUrl(`A trip to ${uncovered.join(", ")}`)}${uncovered.slice(0, 3).map((country) => `&dest=${encodeURIComponent(country)}`).join("")}`}>Plan your trip to {uncovered.slice(0, 3).join(", ")}</a></p>;
        })()}
        <p className={styles.collectionNote}>Prices are per person for the full listed journey. Exact travel dates, inclusions and availability are confirmed with our team. Destination images are illustrative, not a list of included excursions.</p>
      </section>
      <section className={styles.chinaFeature} id="gpt-china-catalogue" aria-labelledby="gpt-china-feature-heading">
        <div className={styles.chinaStage}>
          <div className={styles.chinaMedia}>
            <Image src={CHINA_CAMPAIGN.coverImage} alt={CHINA_CAMPAIGN.coverAlt} style={{ objectPosition: CHINA_CAMPAIGN.coverPosition }} fill sizes="(max-width: 760px) 100vw, 54vw" quality={82} data-campaign-photo-settle />
          </div>
          <div className={styles.chinaFeatureCopy}>
            <p className={styles.chinaPurposes}>Business · Leisure · Education</p>
            <h2 id="gpt-china-feature-heading">China travel services</h2>
            <p className={styles.chinaStatement}>{CHINA_CAMPAIGN.statement}</p>
            <p>Find support for sourcing trips, first or repeat visits, group travel and scholarship applications.</p>
            <div className={styles.actions}>
              <TransitionLink id="gpt-trips-china-campaign" href={CHINA_CAMPAIGN.detailsHref} className={styles.primary}>Explore China services <Arrow /></TransitionLink>
              <TransitionLink id="gpt-trips-special-gallery-china" href="/campaigns/china/gallery" className={styles.secondary}>Explore gallery <Arrow /></TransitionLink>
            </div>
          </div>
        </div>
      </section>
      <section className={styles.howItWorks} aria-labelledby="how-it-works-heading">
        <div className={styles.howIntroduction}>
          <h2 id="how-it-works-heading" data-campaign-display>How it works</h2>
          <p data-campaign-copy>Your trip, coordinated by one team.</p>
        </div>
        <ol className={styles.howSteps} role="list">
          <li data-campaign-rise><span className={styles.howStepIndex} aria-hidden="true">1</span><div><h3>Tell us where.</h3><p>Pick a trip or any country, then tell us what you need.</p></div></li>
          <li data-campaign-rise><span className={styles.howStepIndex} aria-hidden="true">2</span><div><h3>We plan and handle the visa.</h3><p>Your concierge builds the trip around your visa window and books flights, stays, tours and transfers.</p></div></li>
          <li data-campaign-rise><span className={styles.howStepIndex} aria-hidden="true">3</span><div><h3>You travel, we stay reachable.</h3><p>One WhatsApp number answers while you are away.</p></div></li>
        </ol>
      </section>
      <section className={styles.custom} aria-labelledby="gpt-trips-custom-heading"><div><h2 id="gpt-trips-custom-heading">A different journey in mind?</h2><p>A single destination, different dates or a trip entirely your own. Tell us what you are looking for.</p></div><a id="gpt-trips-custom-plan" className={styles.primary} href="/plan">Plan your trip <Arrow /></a></section>
      <dialog ref={dialog} id="gpt-trip-filter-dialog" className={styles.dialog} aria-labelledby="gpt-trip-filter-title" onClose={() => filterButton.current?.focus({ preventScroll: true })} onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className={styles.dialogHeader}><h2 id="gpt-trip-filter-title">Find your trip</h2><button type="button" onClick={() => dialog.current?.close()}>Close</button></div>{filterForm("gpt-mobile-filter")}
      </dialog>
    </main>
    </CampaignMotion>
    <Footer homePage={false} topHref="#gpt-trips-main" />
  </>;
}
