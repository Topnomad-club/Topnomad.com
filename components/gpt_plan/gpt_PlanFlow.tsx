"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { CompactNavMenu } from "../gpt_PersistentNavigation";
import gsap from "gsap";
import TransitionLink from "../gpt_TransitionLink";
import CampaignGlyph from "../gpt_CampaignGlyph";
import { campaigns, campaignFormContext, getCampaign } from "../gpt_campaign_sales/gpt_salesCampaigns";
import { APPLY_COUNTRIES } from "@/data/gpt_enquiryOptions";
import { track } from "@/components/gpt_analytics/gpt_Analytics";
import { capturePosthog, getAnalyticsContext } from "@/components/gpt_analytics/gpt_posthogClient";
import { PRIVACY_PATH, TERMS_PATH } from "@/data/gpt_legal";
import { SITE_CONTACT, SITE_SOCIALS } from "@/data/gpt_siteContact";
import { useCurrencyPricing } from "@/components/gpt_currency/gpt_Currency";
import JourneyRibbon from "./gpt_JourneyRibbon";
import PlanButton from "./gpt_PlanButton";
import PlanFields from "./gpt_PlanFields";
import PlanContact from "./gpt_PlanContact";
import { submitPlan } from "./gpt_submitPlan";
import { CANTON_EXTEND, PATHS, TOUR_CITIES, TOUR_ELSEWHERE, campaignAnswers, fieldsFor, isBudgetExempt, isPath, pathLabel, requestText, resolveContext, reviewGroups, textAnswer, validateContact, validateFields, type Answers, type Errors, type Field, type PathId, type PlanRequest, type PublicContext } from "./gpt_planConfig";
import styles from "./gpt_PlanFlow.module.css";
import { readPlanReturn } from "../gpt_trips/gpt_tripsReturn";

type Screen = "choose" | "tripKind" | "arrival" | "details";
type Draft = { path: PathId | ""; stage: number; highest: number; screen: Screen; branches: Partial<Record<PathId, Answers>>; contact: Answers };
// Memory only: returning through client-side navigation can recover an unfinished
// request. No contact details or free text are written to browser storage.
const memoryDrafts = new Map<string, Draft>();
// Keep retry identity with the tab draft. Resend retains idempotency keys for 24 hours.
const pendingEnquiries = new Map<string, { request: string; id: string; started: number }>();

function createInitialDraft(context: PublicContext): Draft {
  const resolved = resolveContext(context);
  const item = context.type === "campaign" ? resolved.campaign : context.type === "tour" ? resolved.tour : undefined;
  const path = isPath(context.type) ? context.type : context.dest || context.interest ? "trip" : "";
  const initial: Answers = {};
  if (resolved.campaign) {
    initial.campaign = resolved.campaign.title; initial.timing = resolved.campaign.date;
    initial.campaignSelection = context.destination ?? "full-journey";
    const trip = campaigns.find((entry) => entry.slug === resolved.campaign!.id);
    if (trip) initial.destination = campaignFormContext(trip, context.destination).destinations;
  }
  if (context.dest) initial.destination = [...new Set(context.dest.split("|").filter((country) => (APPLY_COUNTRIES as readonly string[]).includes(country)))];
  if (path === "visa" && context.campaign === "canton-fair-2027") {
    initial.visaCampaign = "canton-fair-2027";
    initial.extend = "No, fair only";
  } else if (path === "visa" && context.campaign) initial.purpose = getCampaign(context.campaign)?.title ?? "";
  if (resolved.tour) {
    initial.tour = resolved.tour.title;
    initial.tourCity = resolved.tour.place === "Lagos" ? "Lagos" : resolved.tour.place.startsWith("Abuja") ? "Abuja" : TOUR_ELSEWHERE;
    initial.tourDuration = resolved.tour.duration === "3 days" ? "Multi-day / help me choose" : resolved.tour.duration;
  }
  if (resolved.tourCity) { initial.tourCity = resolved.tourCity[1]; initial.tour = resolved.tourCity[3]; }
  if (resolved.service) initial.service = resolved.service;

  return { path, stage: 0, highest: 0, screen: item ? "arrival" : path ? "details" : "choose", branches: path ? { [path]: initial } : {}, contact: { channel: "Email" } };
}

function Arrow({ back = false }: { back?: boolean }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" style={back ? { transform: "rotate(180deg)" } : undefined}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}

function EnquiryPolicyNotice({ review = false }: { review?: boolean }) {
  return <p className={styles.policyNotice} id={review ? "gpt_plan_policy_review" : "gpt_plan_policy_start"}>
    {review ? "We use your details to review and respond to this enquiry. Before sending, read the " : "Before you start, read the "}
    <a href={PRIVACY_PATH} target="_blank" rel="noopener noreferrer">Privacy Policy</a> and{" "}
    <a href={TERMS_PATH} target="_blank" rel="noopener noreferrer">Terms and Conditions</a>.
    {!review && " These explain how we use your details and how an enquiry works."}
  </p>;
}

export default function PlanFlow({ context, deliveryAvailable }: { context: PublicContext; deliveryAvailable: boolean }) {
  const pricing = useCurrencyPricing();
  const key = JSON.stringify(context);
  const resolved = resolveContext(context);
  const item = context.type === "campaign" ? resolved.campaign : context.type === "tour" ? resolved.tour : undefined;
  // The server and first client render always use the same public context.
  const [draft, setDraft] = useState<Draft>(() => createInitialDraft(context));
  const [restoredKey, setRestoredKey] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState("/");
  const [compactNav, setCompactNav] = useState(false);
  useEffect(() => {
    // Two thresholds, so the header cannot flicker while a finger rests on the edge.
    const sync = () => setCompactNav((compact) => window.scrollY > (compact ? 40 : 80));
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("gpt:scroll-restored", sync);
    return () => { window.removeEventListener("scroll", sync); window.removeEventListener("gpt:scroll-restored", sync); };
  }, []);
  useEffect(() => { setReturnHref(readPlanReturn()?.href ?? "/"); }, []);
  const { path, stage, screen, contact } = draft;
  const answers = campaignAnswers(path, path ? draft.branches[path] ?? {} : {}, context);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [deliveryError, setDeliveryError] = useState("");
  const [failedReference, setFailedReference] = useState("");
  const [receipt, setReceipt] = useState("");
  const [qualified, setQualified] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [copyState, setCopyState] = useState("");
  const [showCopy, setShowCopy] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(false);
  const [showSubmitCue, setShowSubmitCue] = useState(false);
  const submitArea = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  const locked = useRef(false);
  const company = useRef<HTMLInputElement>(null);
  const formViewed = useRef(false);
  const formStarted = useRef(false);
  const lastTrackedStep = useRef("");
  const submitAttempts = useRef(0);
  const dirty = Object.values(draft.branches).some((branch) => branch && Object.entries(branch).some(([field, value]) => !["campaign", "tour", "service"].includes(field) && Boolean(Array.isArray(value) ? value.length : value))) || Boolean(contact.name || contact.email || contact.phone);
  const requestContext = path === "campaign" && textAnswer(answers, "campaignSelection") ? { ...context, destination: textAnswer(answers, "campaignSelection") } : context;
  const request: PlanRequest | undefined = path ? { path, answers, contact, context: requestContext, company: "" } : undefined;
  const analyticsCampaign = path === "campaign" ? campaigns.find(item => item.title === textAnswer(answers, "campaign"))?.slug ?? "custom" : "custom";
  const fixedCampaign = path === "campaign" && analyticsCampaign !== "custom";
  const fullText = request ? requestText(request) : "";

  useEffect(() => {
    const initial = createInitialDraft(context);
    const saved = memoryDrafts.get(key);
    const incomingCampaign = textAnswer(initial.branches.campaign ?? {}, "campaign");
    const matchesArrival = !incomingCampaign || saved?.path === "campaign" && textAnswer(saved.branches.campaign ?? {}, "campaign") === incomingCampaign;
    setDraft(saved && matchesArrival ? saved : initial);
    setRestoredKey(key);
  }, [context, key]);
  useEffect(() => {
    // Do not overwrite a saved request with the initial hydration snapshot.
    if (restoredKey === key && !receipt) {
      // Bound the in-memory cache; no durable storage or server persistence.
      if (!memoryDrafts.has(key) && memoryDrafts.size >= 8) memoryDrafts.delete(memoryDrafts.keys().next().value!);
      memoryDrafts.set(key, draft);
    }
  }, [draft, key, receipt, restoredKey]);
  useEffect(() => {
    if (!dirty || receipt) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, receipt]);
  useEffect(() => () => { motion.current?.kill(); }, []);
  useEffect(() => {
    if (restoredKey !== key || receipt) return;
    const properties = { form: "plan_your_trip", request_type: path, stage, screen, campaign: analyticsCampaign };
    if (!formViewed.current) { formViewed.current = true; capturePosthog("plan_form_viewed", properties); }
    const step = `${screen}:${path}:${stage}`;
    if (lastTrackedStep.current !== step) {
      lastTrackedStep.current = step;
      capturePosthog("plan_step_viewed", properties);
    }
  }, [restoredKey, key, receipt, path, stage, screen, analyticsCampaign]);

  useEffect(() => {
    setShowSubmitCue(false);
    const target = submitArea.current?.querySelector("button[type=submit]");
    if (stage !== 3 || busy || receipt || !target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .9) {
        setShowSubmitCue(false);
        observer.disconnect();
        return;
      }
      setShowSubmitCue(entry.boundingClientRect.bottom > (entry.rootBounds?.bottom ?? window.innerHeight));
    }, { threshold: [0, .9] });
    observer.observe(target);
    return () => observer.disconnect();
  }, [stage, busy, receipt]);

  function markStarted(requestType: PathId | "" = path) {
    if (formStarted.current) return;
    formStarted.current = true;
    capturePosthog("plan_form_started", { form: "plan_your_trip", request_type: requestType, stage, screen });
  }

  function move(next: Partial<Draft>, direction = 1, immediate = false) {
    if (locked.current || sending) return;
    const commit = () => {
      setDraft((current) => ({ ...current, ...next }));
      setErrors({}); setDeliveryError(""); setFailedReference(""); setCopyState("");
    };
    const focus = () => {
      locked.current = false; setBusy(false);
      heading.current?.focus({ preventScroll: true });
      const top = heading.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > window.innerHeight * .55) document.getElementById("gpt_plan_progress")?.scrollIntoView({ block: "start", behavior: "instant" });
    };
    if (immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !content.current) {
      flushSync(commit); focus(); return;
    }
    locked.current = true; setBusy(true);
    motion.current?.kill();
    motion.current = gsap.timeline({ onComplete: focus })
      .to(content.current, { opacity: 0, y: -8 * direction, duration: .13, ease: "power2.in" })
      .call(() => { flushSync(commit); })
      .set(content.current, { y: 12 * direction })
      .to(content.current, { opacity: 1, y: 0, duration: .36, ease: "power3.out", clearProps: "transform,opacity" });
  }

  function change(key: string, value: string | string[]) {
    if (!path) return;
    markStarted();
    const picked = key === "campaign" ? campaigns.find((item) => item.title === value) : undefined;
    if (picked) setEditingCampaign(false);
    // Answers that only made sense for the previous choice must not travel with the new one.
    const reset: Answers = key === "tourCity" ? { tour: TOUR_CITIES.find(([, city]) => city === value)?.[3] ?? "" }
      : key === "phase" ? { extend: "No, fair only", extensionEnd: "", exploration: "" }
      : key === "extend" && value !== CANTON_EXTEND ? { extensionEnd: "", exploration: "" }
      : key === "visaScope" ? { support: [], budget: "" }
      : picked ? { tripPurpose: "" } : {};
    setDraft((current) => ({ ...current, branches: { ...current.branches, [path]: { ...current.branches[path], [key]: value, ...reset, ...(picked ? { timing: picked.dateLabel, destination: [...(picked.countries ?? [])], campaignSelection: "full-journey" } : {}) } } }));
    const field = fieldsFor(path, stage, { ...answers, [key]: value }).find((item) => item.id === key);
    if (errors[key]) {
      const next = { ...answers, [key]: value };
      if (field && !validateFields([field], next)[key]) setErrors((current) => { const copy = { ...current }; delete copy[key]; return copy; });
    }
  }
  function blur(field: Field) {
    const next = { ...errors };
    const error = validateFields([field], answers)[field.id];
    if (error) next[field.id] = error; else delete next[field.id];
    setErrors(next);
  }
  function showErrors(next: Errors, errorStage = stage) {
    capturePosthog("plan_validation_failed", { form: "plan_your_trip", request_type: path, stage: errorStage, screen, error_count: Object.keys(next).length, field_ids: Object.keys(next) });
    setErrors(next);
    requestAnimationFrame(() => {
      const id = Object.keys(next)[0];
      const control = document.getElementById(`gpt_plan_${id}`);
      (control?.matches("input,select,textarea") ? control : control?.querySelector<HTMLElement>("input,select,textarea"))?.focus();
    });
  }
  function continueFlow() {
    if (busy || sending) return;
    if (screen === "choose" || screen === "tripKind") {
      if (!path || (screen === "choose" && !["trip", "visa", "tour"].includes(path)) || (screen === "tripKind" && !["trip", "group", "campaign"].includes(path))) { showErrors({ path: "Please choose what you would like us to handle." }); return; }
      move({ screen: screen === "choose" && path === "trip" ? "tripKind" : "details" }); return;
    }
    if (screen === "arrival") { move({ screen: "details" }); return; }
    const next = stage === 2 ? validateContact(contact) : path ? validateFields(fieldsFor(path, stage, answers), answers) : { path: "Please choose a request type." };
    if (Object.keys(next).length) { showErrors(next); return; }
    capturePosthog("plan_step_completed", { form: "plan_your_trip", request_type: path, stage, screen, campaign: analyticsCampaign });
    move({ stage: Math.min(stage + 1, 3), highest: Math.max(draft.highest, stage + 1) });
  }
  function back() {
    if (stage === 0) move({ screen: item && path === context.type ? "arrival" : !context.type && (path === "trip" || path === "group" || path === "campaign") ? "tripKind" : "choose" }, -1);
    else move({ stage: stage - 1 }, -1);
  }
  function recoverInvalid(before = 3) {
    if (!path) { move({ stage: 0, screen: "choose" }, -1, true); showErrors({ path: "Please choose what you would like us to handle." }); return false; }
    for (let index = 0; index < before; index++) {
      const check = index === 2 ? validateContact(contact) : validateFields(fieldsFor(path, index, answers), answers);
      if (Object.keys(check).length) {
        move({ stage: index, screen: "details" }, -1, true);
        showErrors(check, index);
        return false;
      }
    }
    return true;
  }
  function edit(target: number) {
    if (target === stage) return;
    if (target > stage && !recoverInvalid(target)) return;
    move({ stage: target, screen: path ? "details" : "choose" }, target < stage ? -1 : 1);
  }
  function choose(selected: PathId) {
    markStarted(selected);
    setDraft((current) => ({ ...current, path: selected, highest: selected === current.path ? current.highest : 0 }));
    setErrors({});
  }
  function showSubmissionError(message: string, reference = "") {
    flushSync(() => { setDeliveryError(message); setFailedReference(reference); });
    const summary = document.getElementById("gpt_plan_delivery_error");
    summary?.focus({ preventScroll: true });
    summary?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  async function send() {
    if (!request || receipt || locked.current || sending) return;
    if (!recoverInvalid()) return;
    const requestKey = JSON.stringify(request);
    let pending = pendingEnquiries.get(key);
    if (!pending || pending.request !== requestKey) {
      pending = { request: requestKey, id: crypto.randomUUID(), started: Date.now() };
      if (pendingEnquiries.size >= 8) pendingEnquiries.delete(pendingEnquiries.keys().next().value!);
      pendingEnquiries.set(key, pending);
    }
    const reference = `TN-${pending.id.slice(0, 8).toUpperCase()}`;
    if (Date.now() - pending.started >= 23 * 60 * 60 * 1000) {
      showSubmissionError(`This retry has expired. Contact us with reference ${reference} to check your enquiry.`, reference);
      return;
    }

    locked.current = true;
    setSending(true);
    const telemetry = getAnalyticsContext();
    const startedAt = performance.now();
    const fail = (reason: "rejected" | "network" | "timeout" | "provider_failed" | "provider_unacknowledged") =>
      capturePosthog("plan_submit_failed", { form: "plan_your_trip", request_type: path, stage: 3, attempt_id: telemetry?.attemptId, reason, duration_ms: performance.now() - startedAt });
    capturePosthog("plan_submit_attempted", { form: "plan_your_trip", request_type: path, stage: 3, attempt_id: telemetry?.attemptId, retry: submitAttempts.current++ > 0 });
    let timer = 0;
    try {
      const result = await Promise.race([
        submitPlan({ ...request, company: company.current?.value ?? "", telemetry, submissionId: pending.id }),
        new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(new DOMException("Enquiry response timed out", "TimeoutError")), 18000); }),
      ]);
      if (result?.status === "invalid" && typeof result.message === "string") {
        if (result.errors && result.stage !== undefined) {
          locked.current = false;
          flushSync(() => {
            setDraft(current => ({ ...current, stage: result.stage!, screen: "details" }));
            setDeliveryError("");
          });
          showErrors(result.errors, result.stage);
        } else {
          fail("rejected");
          showSubmissionError(result.message);
        }
      } else if (result?.status === "accepted" && result.reference === reference && typeof result.qualified === "boolean") {
        memoryDrafts.delete(key);
        pendingEnquiries.delete(key);
        flushSync(() => {
          setReceipt(reference);
          setQualified(result.qualified);
          setWhatsapp(result.whatsappUrl ?? "");
        });
        track("lead_submit", { form: "plan_your_trip", routing: result.qualified ? "qualified" : "declined", budget_tier: textAnswer(answers, "budget"), request_type: path });
        heading.current?.focus();
      } else if ((result?.status === "failed" || result?.status === "unconfirmed") && result.reference === reference && typeof result.message === "string") {
        fail(result.status === "failed" ? "provider_failed" : "provider_unacknowledged");
        showSubmissionError(`${result.message} Reference ${reference}.`, reference);
      } else {
        throw new Error("Invalid enquiry response");
      }
    } catch (error) {
      fail(error instanceof DOMException && error.name === "TimeoutError" ? "timeout" : "network");
      showSubmissionError(`We could not confirm that your enquiry was sent. Retry to check the same enquiry. Reference ${reference}.`, reference);
    } finally {
      window.clearTimeout(timer);
      locked.current = false;
      setSending(false);
    }
  }
  async function copyRequest() {
    if (locked.current || !recoverInvalid()) return;
    try { await navigator.clipboard.writeText(fullText); setCopyState("Request copied. Paste it into your email or WhatsApp conversation."); }
    catch { setShowCopy(true); setCopyState("Select and copy the request below."); }
  }

  const title = receipt ? "Enquiry submitted" : screen === "choose" ? "What would you like us to handle?" : screen === "tripKind" ? "How would you like to travel?" : screen === "arrival" ? item?.title ?? "Your selected journey" : stage === 0 ? path === "visa" ? "A few details for your visa support." : path === "unsure" ? "Start with what you have in mind." : "Tell us about your journey." : stage === 1 ? "The details, handled." : stage === 2 ? "How should we reach you?" : "Review your request.";
  const introduction = screen === "choose" ? "Start with what you know. We will ask only for the details that help us plan the next step." : screen === "tripKind" ? "Choose the type of journey you have in mind." : stage === 0 ? "No need to have it all figured out. Tell us what you know and we will take it from there." : stage === 1 ? path === "visa" ? "Our team will review the appropriate support. This is not an eligibility decision or a visa guarantee." : "Choose the parts you would like taken off your hands." : stage === 2 ? "A real conversation starts here. No account needed." : "Check the details below. You can go back and change anything.";

  return <main className={`${styles.page} ${(screen === "choose" || screen === "tripKind") ? styles.chooser : ""}`} data-gpt-plan>
    <header className={styles.header} data-gpt-nav-access data-compact={compactNav || undefined}>
      <TransitionLink className={styles.homeLink} href="/" aria-label="Top Nomads home" onClick={(event) => { if (dirty && !receipt && !window.confirm("Leave this request? Your draft stays available in this tab until you refresh or close it.")) event.preventDefault(); }}>
        <img className={styles.fullBrand} src="/brand/gpt_logo_h_color.png" alt="Top Nomads" width="150" height="58" />
        <span className="gpt-quick-home" aria-hidden="true"><img src="/brand/gpt_mark_color.png" alt="" width="29" height="30" /></span>
      </TransitionLink>
      <span className={styles.routeTitle}>Plan My Trip</span>
      <TransitionLink className={styles.returnLink} href={returnHref} returnToSource onClick={(event) => { if (dirty && !receipt && !window.confirm("Leave the form? Your draft stays available in this tab until you refresh or close it.")) event.preventDefault(); }}><span>{returnHref === "/" ? "Exit to home" : "Return to previous page"}</span></TransitionLink>
      <CompactNavMenu
        compact={compactNav}
        onLeave={() => !dirty || Boolean(receipt) || window.confirm("Leave the form? Your draft stays available in this tab until you refresh or close it.")}
        returnLink={compactNav ? <TransitionLink href={returnHref} returnToSource onClick={(event) => { if (dirty && !receipt && !window.confirm("Leave the form? Your draft stays available in this tab until you refresh or close it.")) event.preventDefault(); }}>{returnHref === "/" ? "Exit to home" : "Return to previous page"}</TransitionLink> : undefined}
      />
    </header>
    <div className={styles.canvas}>
      <div id="gpt_plan_progress" className={styles.progressAnchor}><JourneyRibbon stage={stage} highest={draft.highest} path={path ? pathLabel(path) : ""} busy={busy || sending || Boolean(receipt)} go={edit} /></div>
      {!receipt && stage === 0 && <EnquiryPolicyNotice />}
      <noscript><p className={styles.notice}>This guided form needs JavaScript. You can still plan your trip by emailing <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>.</p></noscript>
      <form noValidate onSubmit={(event) => { event.preventDefault(); if (stage === 3 && screen === "details") { void send(); } else continueFlow(); }} aria-busy={busy || sending}>
        <div className={styles.honeypot} aria-hidden="true"><label htmlFor="gpt_plan_company">Leave this field empty</label><input ref={company} id="gpt_plan_company" name="company" tabIndex={-1} autoComplete="off" /></div>
        <div ref={content} className={`${styles.content} ${screen === "arrival" ? styles.arrival : ""} ${stage === 3 || receipt ? styles.fullWidth : ""}`}>
          {receipt ? <section className={styles.receipt} aria-labelledby="gpt_plan_heading">
            <span className={styles.receiptMark} aria-hidden="true"><CampaignGlyph name="check" size={26} /></span>
            <h1 id="gpt_plan_heading" tabIndex={-1} ref={heading}>{title}</h1>
            <p>Your enquiry was submitted for our team to review. You can use the reference below if you get in touch.</p>
            {qualified && whatsapp && <a className={styles.primary} href={whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_handoff", { request_type: path, budget_tier: textAnswer(answers, "budget") })}>Continue on WhatsApp <Arrow /></a>}
            {!qualified && <>
              <a className={styles.primary} href={SITE_CONTACT.newsletterHref}>Join the newsletter <Arrow /></a>
              <p className={styles.fieldHint}>Opens your email app to request newsletter updates.</p>
              <a className={styles.textButton} href={SITE_SOCIALS[0].href} target="_blank" rel="noopener noreferrer">Follow Top Nomads</a>
            </>}
            <p className={styles.reference}>Enquiry reference: <strong>{receipt}</strong></p>
            <p className={styles.fieldHint}>This is an enquiry, not a confirmed booking. No payment has been taken.</p>
            <TransitionLink className={qualified ? styles.primary : styles.textButton} href="/">Back to Top Nomads <Arrow /></TransitionLink>
          </section> : <>
            {screen === "arrival" && item && <div className={styles.arrivalImage}><Image src={item.image} alt={item.alt} fill sizes="(max-width: 760px) 90vw, 42vw" quality={78} priority /></div>}
            <div className={`${styles.intro} ${stage < 2 && screen !== "arrival" ? styles.introLandscape : ""}`}>
              <h1 id="gpt_plan_heading" tabIndex={-1} ref={heading}>{title}</h1>
              {screen === "arrival" ? <><p>{resolved.campaign ? campaigns.find((trip) => trip.slug === resolved.campaign!.id) && campaignFormContext(campaigns.find((trip) => trip.slug === resolved.campaign!.id)!, context.destination).interest : `You are planning around ${item?.title}. Is that right?`}</p><div className={styles.arrivalActions}><PlanButton className={styles.primary} type="submit" disabled={busy}>Continue with this <Arrow /></PlanButton><PlanButton className={styles.secondary} type="button" onClick={() => move({ screen: "choose" }, -1)}>Change what I need</PlanButton></div></> : <>
                <p>{introduction}</p>
                {stage < 2 && screen !== "choose" && path && <PlanButton className={styles.textButton} type="button" onClick={() => move({ stage: 0, screen: "choose" }, -1)} disabled={busy}>Change what I need</PlanButton>}
                {stage < 2 && <picture className={styles.atmosphere} aria-hidden="true"><source media="(max-width: 760px)" srcSet="/images/gpt_plan_welcome_grass_mobile.webp" /><img src="/images/gpt_plan_welcome_grass.webp" alt="" width="1440" height="480" decoding="async" /></picture>}
              </>}
            </div>
            {screen !== "arrival" && <div className={styles.working}>
              {context.interest && !fixedCampaign && <p className={styles.fieldHint}><strong>You are asking about:</strong> {context.interest}</p>}
              {resolved.unavailable && <p className={styles.notice}>The item in your link is not currently listed for booking. We have kept its reference for the team. Choose another option or ask us to review it.</p>}
              {Object.keys(errors).length > 0 && <div className={styles.errorSummary} role="alert"><strong>A few details need checking.</strong><p>{Object.values(errors)[0]}</p></div>}
              {screen === "choose" || screen === "tripKind" ? <fieldset className={styles.pathList} id="gpt_plan_path" aria-invalid={Boolean(errors.path)} aria-describedby={errors.path ? "gpt_plan_path_error" : undefined}>
                <legend className={styles.srOnly}>Choose what you would like us to handle</legend>
                {PATHS.filter(option => screen === "choose" ? ["trip", "visa", "tour"].includes(option.id) : ["trip", "group", "campaign"].includes(option.id)).map((option) => <label key={option.id} className={styles.pathRow} data-selected={path === option.id || undefined}>
                  <input type="radio" name="path" value={option.id} checked={path === option.id} onChange={() => choose(option.id)} />
                  <span><strong>{screen === "tripKind" && option.id === "trip" ? "Plan a bespoke trip" : option.label}</strong><small>{screen === "tripKind" && option.id === "trip" ? "A journey arranged around you, your family or your private group." : option.description}</small></span><span className={styles.choiceArrow} aria-hidden="true">{path === option.id ? <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m5 12 4 4 10-10" /></svg> : <Arrow />}</span>
                </label>)}
                {screen === "choose" && <div><PlanButton className={styles.textButton} type="button" onClick={() => move({ path: "service", highest: 0, screen: "details" })}>Only need one travel service?</PlanButton><br /><PlanButton className={styles.textButton} type="button" onClick={() => move({ path: "unsure", highest: 0, screen: "details" })}>Not sure where to start?</PlanButton></div>}
                {errors.path && <p id="gpt_plan_path_error" className={styles.errorText}>{errors.path}</p>}
              </fieldset> : stage < 2 && path ? <>
                {path === "campaign" && <>
                  <p className={styles.fieldHint}><strong>{textAnswer(answers, "campaign") || "Choose your campaign below"}</strong>{Array.isArray(answers.destination) && <>: {answers.destination.join(", ")}</>}{fixedCampaign && <>. {textAnswer(answers, "timing")}</>}. Availability is confirmed by the team. No place is reserved at this stage.</p>
                  {fixedCampaign && stage === 0 && <PlanButton className={styles.textButton} type="button" onClick={() => setEditingCampaign(value => !value)}>{editingCampaign ? "Keep this trip" : "Change trip"}</PlanButton>}
                </>}
                <PlanFields fields={fieldsFor(path, stage, answers).filter(field => !fixedCampaign || editingCampaign || !["campaign", "timing"].includes(field.id))} answers={answers} errors={errors} change={change} blur={blur} />
              </> : stage === 2 ? <PlanContact contact={contact} errors={errors} setErrors={setErrors} change={(key, value) => { markStarted(); setDraft((current) => ({ ...current, contact: { ...current.contact, [key]: value } })); }} /> : request && <>
                <div className={styles.review}>{reviewGroups(request, pricing).map((group) => <section key={group.title} aria-labelledby={`gpt_plan_review_${group.stage}`}>
                  <div className={styles.reviewHeading}><h2 id={`gpt_plan_review_${group.stage}`}>{group.title}</h2><PlanButton className={styles.textButton} type="button" disabled={sending} onClick={() => edit(group.stage)} aria-label={`Edit ${group.title.toLowerCase()}`}>Edit <Arrow /></PlanButton></div>
                  {group.rows.length ? <dl>{group.rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl> : <p>No additional details. You can discuss this with the team.</p>}
                </section>)}</div>
<div className={styles.nextStep}><h2>What happens next?</h2><p>We check your answers{path && !isBudgetExempt(path, answers) && " and budget"}, then invite suitable requests to continue on WhatsApp. Availability, quotes and arrangements are confirmed before booking.</p></div>
                {deliveryError && <div id="gpt_plan_delivery_error" className={styles.errorSummary} role="alert" tabIndex={-1}>
                  <p>{deliveryError}</p>
                  <p><a href={`${SITE_CONTACT.whatsapp}?text=${encodeURIComponent(failedReference ? `Enquiry reference: ${failedReference}\n\n${fullText}` : fullText)}`} target="_blank" rel="noopener noreferrer">Send details separately on WhatsApp</a> or <a href={`mailto:${SITE_CONTACT.email}`}>email the team</a>.</p>
                </div>}
                <EnquiryPolicyNotice review />
                <div ref={submitArea} className={styles.sendActions}>
                  <div><h3>Ready when you are.</h3><p id="gpt_plan_submission_note">An enquiry, not a booking. No payment is taken.</p></div>
                  <PlanButton className={styles.primary} type="submit" disabled={sending} aria-describedby="gpt_plan_policy_review gpt_plan_submission_note gpt_plan_delivery_status">{sending ? "Sending your request…" : deliveryError ? "Retry enquiry" : "Submit my enquiry"}{!sending && <Arrow />}</PlanButton>
                </div>
                <PlanButton className={styles.textButton} type="button" disabled={sending} onClick={() => void copyRequest()}>Copy details</PlanButton>
                <p id="gpt_plan_delivery_status" className={styles.fieldHint}>{!deliveryAvailable && "Email sending is temporarily unavailable. You can copy your enquiry details."}</p><p role="status" className={styles.fieldHint}>{copyState}</p>
                {showCopy && <label className={styles.copyLabel}>Your request<textarea readOnly rows={12} value={fullText} onFocus={(event) => event.target.select()} /></label>}
              </>}
              {stage === 3 && <div className={styles.navigation}><PlanButton className={styles.back} type="button" onClick={back} disabled={busy || sending}><Arrow back />Previous: Contact</PlanButton></div>}
              {stage < 3 && <div className={styles.navigation}>
                {screen !== "choose" && screen !== "tripKind" && <PlanButton className={styles.back} type="button" onClick={back} disabled={busy}><Arrow back />{stage === 0 ? (item && path === context.type ? "Review selection" : "Request type") : `Previous: ${stage === 1 ? "Your trip" : "What you need"}`}</PlanButton>}
                <PlanButton className={styles.primary} type="submit" disabled={busy || ((screen === "choose" || screen === "tripKind") && !path)}>Continue <Arrow /></PlanButton>
              </div>}
            </div>}
          </>}
        </div>
      </form>
      {stage === 3 && !receipt && showSubmitCue && <button className={styles.submitCue} type="button" aria-label="Scroll to submit your enquiry"
        onClick={() => submitArea.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 4v15m-6-6 6 6 6-6" /></svg>
      </button>}
      {!receipt && <aside className={styles.summary} aria-label="Your request so far">
        <div className={styles.summaryIdentity}><h2>Your trip, so far</h2><p>{path ? pathLabel(path) : "The beginning of your next journey."}</p>{stage > 0 && <PlanButton className={styles.summaryEdit} type="button" onClick={() => edit(0)} disabled={busy || sending}>Edit trip <Arrow /></PlanButton>}</div>
        <dl>
          {[{ label: "Destination", value: (Array.isArray(answers.destination) ? answers.destination.join(", ") : textAnswer(answers, "destination")) || textAnswer(answers, "campaign") || textAnswer(answers, "tour") }, { label: "Timing", value: textAnswer(answers, "timing") || (textAnswer(answers, "campaign") === resolved.campaign?.title ? resolved.campaign.date : "") }, { label: "Travellers", value: textAnswer(answers, "travellers") }].map(({ label, value }) => <div key={label}><dt>{label}</dt><dd data-known={Boolean(value) || undefined}>{value || "To be decided"}</dd></div>)}
        </dl>
      </aside>}
      <p className={styles.privacy}>Your draft stays in this tab while you explore. Refreshing or closing the tab clears it. Please do not share sensitive documents here.</p>
    </div>
  </main>;
}
