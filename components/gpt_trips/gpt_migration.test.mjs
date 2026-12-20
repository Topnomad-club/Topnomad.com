import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";

// Framework boundaries are stubbed; these are source/SSR tests, not browser QA.
const directory = dirname(fileURLToPath(import.meta.url));
const site = resolve(directory, "../..");
const require = createRequire(resolve(site, "package.json"));
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup: renderMarkup } = require("react-dom/server");
const cache = new Map();
function load(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} }; cache.set(filename, module);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  function localRequire(id) {
    if (id.endsWith(".module.css")) return { __esModule: true, default: new Proxy({}, { get: (_, key) => key }) };
    if (id === "next/image") return { __esModule: true, default: ({ fill, preload, quality, ...props }) => React.createElement("img", props) };
    if (id.endsWith("gpt_CampaignMotion")) return { CampaignMotion: ({ children }) => children };
    if (id.endsWith("page-transition/TransitionLink")) return { TransitionLink: ({ children, returnToSource, ...props }) => React.createElement("a", props, children) };
    if (id.endsWith("footer/Footer")) return { Footer: () => React.createElement("footer", {}, "Existing v1 footer") };
    if (id.startsWith(".") || id.startsWith("@/")) {
      const base = id.startsWith("@/") ? resolve(site, id.slice(2)) : resolve(dirname(filename), id);
      const target = extname(base) ? base : [base + ".ts", base + ".tsx"].find(existsSync);
      assert.ok(target, id); return load(target);
    }
    return require(id);
  }
  vm.runInThisContext(`(function(require,module,exports){${compiled}\n})`, { filename })(localRequire, module, module.exports);
  return module.exports;
}
const sales = load(resolve(site, "lib/gpt_campaigns.ts"));
const catalogue = load(resolve(directory, "gpt_tripCatalogue.ts"));
const returns = load(resolve(directory, "gpt_navigationReturn.ts"));
const requests = load(resolve(site, "components/gpt_campaign/gpt_campaignRequests.ts"));
const { default: TripsIndex } = load(resolve(directory, "gpt_TripsIndex.tsx"));
const { CampaignSalesPage } = load(resolve(site, "components/gpt_campaign/gpt_CampaignSalesPage.tsx"));
const { CurrencyProvider } = load(resolve(site, "components/gpt_currency/gpt_Currency.tsx"));
const currency = load(resolve(site, "lib/gpt_currency.ts"));
const fixtureMarket = { updatedAt: "2026-11-23T00:00:00.000Z", rates: { USD: 1, NGN: 1500, EUR: .9, CNY: 7, JPY: 150, GMD: 70 } };
function renderToStaticMarkup(element, pricing = currency.pricingForCurrency("NGN", fixtureMarket)) {
  return renderMarkup(React.createElement(CurrencyProvider, { pricing }, element));
}
const empty = catalogue.EMPTY_TRIP_FILTERS;
const source = path => readFileSync(resolve(site, path), "utf8");

test("three current packages use exact founder totals, countries and 6.5m per-person pricing", () => {
  assert.deepEqual(sales.campaigns.map(trip => trip.days), [11,11,10]);
  assert.deepEqual(sales.campaigns.map(trip => trip.journey.filter(card => card.kind === "destination").map(card => card.days)), [[5,1,5],[4,3,4],[5,5]]);
  for (const trip of sales.campaigns) {
    assert.equal(trip.price, 6500000); assert.equal(sales.campaignDeposit(trip), null);
    assert.equal(sales.campaignBalanceLabel(trip), "31 December 2026"); assert.equal(trip.inclusionsConfirmed, true); assert.ok(!trip.services.some((s) => s.id === "transfers"));
    // Founder approved the 2027 travel year on 30 Nov 2026; slugs stay year-free and no December/2026 terms return.
    assert.match(trip.dateLabel, /2027/); assert.doesNotMatch(trip.dateLabel + trip.slug, /December|2026/); assert.doesNotMatch(trip.slug, /2027/);
    assert.equal(trip.journey.filter(card => card.kind === "destination").reduce((sum, card) => sum + card.days, 0), trip.days);
  }
});
test("search, AND/OR facets, budget, stable sorts and URL roundtrip survive migration", () => {
  assert.equal(catalogue.filterTrips({...empty,q:"Cancun"})[0].slug,"cancun-cabo-san-lucas");
  assert.equal(catalogue.filterTrips({...empty,q:"Thailand Vietnam"}).length,1);
  assert.equal(catalogue.filterTrips({...empty,countries:["Malaysia","Vietnam"]}).length,2);
  assert.equal(catalogue.filterTrips({...empty,countries:["Mexico"],regions:["Asia"]}).length,0);
  assert.equal(catalogue.filterTrips({...empty,regions:["Africa"]}).length,0);
  assert.equal(catalogue.filterTrips({...empty,min:"6500000",max:"6500000"}).length,3);
  assert.equal(catalogue.filterTrips({...empty,max:"6499999"}).length,0);
  assert.ok(catalogue.tripBudgetError({...empty,min:"7000000",max:"6000000"}));
  const filters={...empty,q:"Thailand",countries:["Malaysia"],regions:["Asia"],max:"6500000",sort:"price-high"};
  assert.deepEqual(catalogue.parseTripFilters(catalogue.tripFilterParams(filters)),filters);
  assert.equal(catalogue.parseTripFilters(new URLSearchParams("country=Atlantis&min=-3&sort=invalid")).sort,"recommended");
});
test("catalogue SSR has exactly three entries with sales-only exits and actual logo", () => {
  const html=renderToStaticMarkup(React.createElement(TripsIndex,{initialFilters:empty}));
  assert.equal((html.match(/<article\b/g)??[]).length,3);
  assert.match(html,/logo-h-color/); assert.match(html,/3 trips found/);
  for(const trip of sales.campaigns) assert.equal((html.match(new RegExp(`href="/campaigns/${trip.slug}"`,"g"))??[]).length,trip===sales.campaigns[0]?2:1);
  assert.doesNotMatch(html,/gallery|₦5,500,000|December 2026|—/i);
  assert.match(html,/<footer/); assert.match(html,/action="\/campaigns"/);
});
test("zero results stay honest, retain recovery and do not invent inventory", () => {
  const html=renderToStaticMarkup(React.createElement(TripsIndex,{initialFilters:{...empty,regions:["Africa"]}}));
  assert.equal((html.match(/<article\b/g)??[]).length,0);
  assert.match(html,/No promo trip in Africa yet\./); assert.match(html,/href="\/apply">Plan your trip/);
  assert.match(html,/Clear filters/);
  // Founder rule (30 Nov 2026): every enquiry is qualified by /apply before WhatsApp, so the catalogue links to the form, never straight to wa.me.
  assert.match(html,/href="\/apply/); assert.doesNotMatch(html,/wa\.me/);
});
test("catalogue and both campaign price locations SSR in the same detected currency", () => {
  for (const code of ["NGN","USD","EUR","CNY","JPY"]) {
    const pricing = currency.pricingForCurrency(code,fixtureMarket);
    const expected = currency.formatPrice(6500000,pricing);
    const index = renderToStaticMarkup(React.createElement(TripsIndex,{initialFilters:empty}),pricing);
    // 4 trip prices + 5 China package prices, all in the same detected currency.
    assert.equal((index.match(new RegExp(`data-gpt-currency="${code}"`,"g"))??[]).length,9);
    assert.ok(index.includes(expected));
    assert.ok(index.includes(`Minimum (${code})`));
    assert.doesNotMatch(index,/Prices shown in|Estimated conversion|Rates dated|payment quote|Conversion is temporarily unavailable/);
    for (const campaign of sales.campaigns) {
      const html = renderToStaticMarkup(React.createElement(CampaignSalesPage,{campaign}),pricing);
      assert.equal((html.match(new RegExp(`data-gpt-currency="${code}"`,"g"))??[]).length,2);
      assert.ok(html.includes(expected));
      assert.doesNotMatch(html,/Prices shown in|Estimated conversion|Rates dated|payment quote|Conversion is temporarily unavailable/);
      if(code!=="NGN") assert.doesNotMatch(html,/₦6,500,000/);
      assert.doesNotMatch(html,/gallery|—/i);
    }
  }
});
test("localized exact budget boundaries match displayed amounts and canonical URLs", () => {
  for (const code of ["NGN","USD","EUR","CNY","JPY"]) {
    const pricing = currency.pricingForCurrency(code,fixtureMarket);
    const local = currency.convertedAmount(6500000,"NGN",pricing);
    const bound = currency.baseBudget(String(local),pricing);
    const filters = {...empty,min:bound,max:bound};
    assert.equal(catalogue.filterTrips(filters,sales.campaigns,pricing).length,3);
    assert.deepEqual(catalogue.parseTripFilters(catalogue.tripFilterParams(filters)),filters);
    const below = currency.baseBudget(String(local-1),pricing);
    assert.equal(catalogue.filterTrips({...empty,max:below},sales.campaigns,pricing).length,0);
  }
});
test("missing rates show a quote and disable budget fields without hiding inventory", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex,{initialFilters:empty}),currency.USD_PRICING);
  assert.match(html,/Price on request/); assert.match(html,/Budget filtering is temporarily unavailable/);
  assert.match(html,/<fieldset[^>]*disabled=""[^>]*><legend>Budget per person/);
  assert.match(html,/3 trips found/); assert.doesNotMatch(html,/₦6,500,000|\$6,500,000/);
});
test("all three sales SSR pages preserve minimal header, full template and no inspection links", () => {
  for(const campaign of sales.campaigns){
    const html=renderToStaticMarkup(React.createElement(CampaignSalesPage,{campaign}));
    assert.match(html,/₦6,500,000/); assert.match(html,/per person/);
    assert.match(html,/id="gpt-campaign-brand-link"[^>]*href="\/"/);
    assert.match(html,/id="gpt-campaign-back"[^>]*href="\/campaigns"/);
    assert.equal((html.match(/data-campaign-card="true"/g)??[]).length,campaign.journey.length);
    assert.match(html,/Separate quote/); assert.match(html,/Not what you had in mind/); assert.match(html,/<footer/);
    assert.doesNotMatch(html,/gallery|returnToSource|All trips|Back to home|An earlier campaign|50% deposit|—/i);
    assert.equal((html.match(/type="radio"/g)??[]).length,campaign.journey.filter(card=>card.kind==="destination").length+1);
  }
});
test("single-destination requests retain separate quotes, month context and native WhatsApp", () => {
  for(const campaign of sales.campaigns){
    const options=requests.campaignRequestOptions(campaign);
    assert.equal(options[0].kind,"full");
    for(const option of options.slice(1)){
      assert.match(option.message,/separate per-person quote/); assert.ok(option.message.includes(campaign.dateLabel));
      assert.doesNotMatch(option.message,/₦[0-9]/);
    }
    assert.equal(new URL(requests.campaignCustomTripUrl(campaign)).origin,"https://wa.me");
    assert.throws(()=>requests.campaignRequestEndpoint({...campaign,whatsappNumber:"javascript:invalid"}));
  }
});
test("every migrated image is local and existing generated-image provenance is retained", () => {
  for(const campaign of sales.campaigns){
    for(const image of [campaign.hero,...campaign.journey.map(card=>card.image).filter(Boolean)]){
      assert.ok(image.src.startsWith("/assets/gpt_")); assert.ok(existsSync(resolve(site,"public"+image.src)),image.src);
      if(image.src.includes("gpt_package_"))assert.match(image.alt,/AI-generated/);
    }
  }
});
test("approved hero rhythm, mobile two-column catalogue and reduced motion stay explicit", () => {
  const css=source("components/gpt_campaign/gpt_CampaignSalesPage.module.css");
  assert.match(css,/\.heroCopy \.heroTitle\s*\{[^}]*line-height:\s*1\.04;[^}]*margin:\s*0 0 clamp\(22px,/s);
  assert.match(css,/\.backLink\s*\{[^}]*min-height:\s*48px/);
  const indexCss=source("components/gpt_trips/gpt_TripsIndex.module.css");
  assert.match(indexCss,/@media \(max-width:700px\)[\s\S]*grid-template-columns: repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(indexCss,/\.dialog \{[^}]*margin: auto;/);
  assert.match(css,/\.chapterHeading h2, \.handled h2 \{[^}]*font-weight: 700;/);
  for(const file of [css,indexCss,source("components/gpt_campaign/gpt_CampaignRequest.module.css")]){
    assert.doesNotMatch(file,/var\(--gpt-/); assert.match(file,/prefers-reduced-motion/);
  }
});
test("search focus is drawn around its rounded compound control, not a protruding input rectangle", () => {
  const css=source("components/gpt_trips/gpt_TripsIndex.module.css");
  assert.match(css,/\.search:focus-within\s*\{[^}]*outline:\s*2px solid var\(--color-ink\)/);
  assert.match(css,/\.page \.search input:focus-visible\s*\{\s*outline:\s*none;/);
  assert.match(css,/\.page \.search button:focus-visible\s*\{[^}]*outline-offset:\s*-5px/);
});
test("home renders only invitation and footer after Story, and menu has no removed anchors", () => {
  const page=source("app/page.tsx");
  assert.match(page,/<Story\s*\/>\s*<\/HeroTakeover>\s*<Closing\s*\/>\s*<Footer\s*\/>/);
  assert.doesNotMatch(page,/<(?:Route|TourAtlas|Groups|Academy|Services|Journal|Faq|NewsletterPopup)\b/);
  const {NAV}=load(resolve(site,"lib/content.ts"));
  assert.deepEqual(NAV.map(item=>item.href),["/campaigns","/#story","/#enquire"]);
});
test("route adapter exposes catalogue/details, retains old link migration and excludes inspection routing", () => {
  const route=source("app/gpt_campaigns/[gpt_slug]/page.tsx"),config=source("next.config.ts");
  assert.match(config,/source: "\/campaigns"/); assert.match(config,/source: "\/trips"/);
  assert.match(route,/await searchParams/); assert.match(route,/singapore-thailand-december-2026/);
  assert.doesNotMatch(route,/function generateStaticParams/);
  assert.doesNotMatch(route+config,/gallery/i);
});
test("contextual Back preserves filtered entry/focus/scroll and cannot use an external origin", () => {
  const data=new Map(); const previousWindow=globalThis.window,previousDocument=globalThis.document;
  globalThis.window={location:{pathname:"/campaigns",search:"?country=Mexico",hash:"#gpt-trip-catalogue"},scrollY:920,innerWidth:1366,innerHeight:768,sessionStorage:{getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}};
  globalThis.document={querySelector:()=>({getBoundingClientRect:()=>({top:210})})};
  try{
    const path="/campaigns/cancun-cabo-san-lucas";
    returns.saveNavigationDeparture(path,"#gpt-trip-catalogue-cancun-cabo-san-lucas");
    const saved=returns.readCampaignReturn(path);
    assert.equal(saved.href,"/campaigns?country=Mexico#gpt-trip-catalogue"); assert.equal(saved.y,920);
    assert.equal(saved.selector,"#gpt-trip-catalogue-cancun-cabo-san-lucas");
    assert.equal(returns.navigationReturnTop(saved,1366,768,500),920);
    assert.equal(returns.navigationReturnTop(saved,390,844,1200),990);
    window.location={pathname:path,search:"",hash:""};window.scrollY=150;
    returns.saveNavigationDeparture("/campaigns",undefined,true);
    assert.equal(returns.readCampaignReturn(path).href,saved.href);
    data.set("gpt-v1-navigation:origin:"+path,JSON.stringify({...saved,href:"//evil.example"}));
    assert.equal(returns.readCampaignReturn(path),null);
    data.set("gpt-v1-navigation:origin:"+path,JSON.stringify({...saved,href:"javascript:alert(1)"}));
    assert.equal(returns.readCampaignReturn(path),null);
  }finally{globalThis.window=previousWindow;globalThis.document=previousDocument;}
});
test("route cover waits for committed destination/readiness, locks reentry and preserves native links", () => {
  const provider=source("components/page-transition/PageTransition.tsx"),link=source("components/page-transition/TransitionLink.tsx");
  assert.match(provider,/destination\.committed = true;\s*router\.push\(destination\.href, \{ scroll: false \}\)/);
  assert.match(provider,/destination\.path !== pathname/); assert.match(provider,/now - started < 1800/);
  assert.match(provider,/data-trips-ready/); assert.match(provider,/data-motion-ready/);
  assert.match(provider,/if \(busy\.current\) return/); assert.match(provider,/onExitComplete=\{finish\}/);
  assert.match(provider,/if \(destination.pathname === pathname\) \{\s*router.push\(fullHref, \{ scroll: false \}\);\s*return;/);
  assert.match(provider,/!destination.hash && \(returning/);
  assert.match(provider,/href.startsWith\("#"\) && pathname !== "\/"/);
  assert.match(link,/e\.metaKey/); assert.match(link,/rest\.download !== undefined/);
  assert.doesNotMatch(link,/\.\.\.returnToSource/);
});
