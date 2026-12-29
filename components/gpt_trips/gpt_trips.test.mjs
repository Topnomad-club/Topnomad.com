import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";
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
    if (id === "next/image") return { __esModule: true, default: ({ fill, preload, priority, quality, ...props }) => React.createElement("img", props) };
    if (id.endsWith("gpt_CampaignMotion")) return { CampaignMotion: ({ children }) => children };
    if (id.endsWith("gpt_TransitionLink")) return { __esModule: true, default: ({ children, returnToSource, ...props }) => React.createElement("a", props, children) };
    if (id.endsWith("gpt_PageTransitionProvider")) return { usePageTransition: () => ({ navigate() {}, transitioning: false }) };
    if (id === "gsap") return { __esModule: true, default: {} };
    if (id === "gsap/ScrollTrigger") return { ScrollTrigger: {} };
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
const sales = load(resolve(site, "components/gpt_campaign_sales/gpt_salesCampaigns.ts"));
const catalogue = load(resolve(directory, "gpt_tripCatalogue.ts"));
const returns = load(resolve(directory, "gpt_tripsReturn.ts"));
const { default: TripsIndex } = load(resolve(directory, "gpt_TripsIndex.tsx"));
const { CampaignSalesPage } = load(resolve(site, "components/gpt_campaign_sales/gpt_CampaignSalesPage.tsx"));
const { default: ChinaCampaignPage } = load(resolve(site, "components/gpt_campaign_sales/gpt_ChinaCampaignPage.tsx"));
const { CurrencyProvider } = load(resolve(site, "components/gpt_currency/gpt_Currency.tsx"));
function renderToStaticMarkup(element) { return renderMarkup(React.createElement(CurrencyProvider, { pricing: { currency: "NGN", ngnRate: 1, usdRate: 1500, updatedAt: null } }, element)); }
const { EMPTY_TRIP_FILTERS: empty } = catalogue;
const legacy = sales.campaigns.slice(0, 6);
const multiDestination = legacy.filter(trip => trip.journey.filter(card => card.kind === "destination").length > 1);
const filterLegacy = filters => catalogue.filterTrips(filters, legacy);

test("Trips has a quiet intro and a semantic, fully readable three-step process", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: empty }));
  assert.match(html, /class="introLead"/);
  assert.doesNotMatch(html, /class="signposts"|class="trust"|Why travellers trust Top Nomads|Written refund rule if a visa is refused/);
  const process = html.match(/<section class="howItWorks"[\s\S]*?<\/section>/)?.[0];
  assert.ok(process);
  assert.match(process, /<ol class="howSteps" role="list">/);
  assert.equal((process.match(/<li\b/g) ?? []).length, 3);
  assert.equal((process.match(/<h3>/g) ?? []).length, 3);
  assert.match(process, /then tell us what you need/);
  assert.match(process, /Your concierge builds the trip around your visa window/);
  assert.match(process, /One WhatsApp number answers while you are away/);
  assert.doesNotMatch(process, /\sstyle="|\shidden(?:=|[\s>])|aria-hidden="true">(?:Tell|We plan|You travel)/);
});

test("Trips shows departures before a dedicated China service feature", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: empty }));
  const specials = html.indexOf('id="gpt-china-catalogue"');
  assert.ok(specials > html.lastIndexOf('data-trip-card='));
  assert.match(html, /href="#gpt-china-catalogue"/);
  const section = html.slice(specials, html.indexOf("</section>", specials));
  assert.match(section, /Business · Leisure<\//);
  assert.match(section, /href="\/campaigns\/china"/);
  assert.doesNotMatch(section, /Explore gallery|href="\/campaigns\/china\/gallery"/);
  assert.doesNotMatch(html, /href="\/campaigns\/(?:turkey|gambia)\b/);
  assert.doesNotMatch(html, /aria-label="Trip 1 of 3"/);
});

test("China keeps recurring services separate from the Canton Fair campaign", () => {
  const html = renderToStaticMarkup(React.createElement(ChinaCampaignPage, { image: "/images/gpt_spotlight_china_campaign_1536.webp" }));
  assert.match(html, /Travel/);
  for (const price of ['₦2,250,000', '₦450,000', '₦1,500,000']) {
    assert.ok(html.includes(price));
  }
  const requests = [...html.matchAll(/id="gpt-china-service-\d+" href="([^"]+)"/g)];
  const { CHINA_OFFERS } = load(resolve(site, "data/gpt_chinaOffers.ts"));
  assert.equal(requests.length, CHINA_OFFERS.length);
  requests.forEach(([, href], index) => {
    const url = new URL(href.replaceAll("&amp;", "&"), "https://example.test");
    assert.equal(url.pathname, "/plan");
    assert.equal(url.searchParams.get("dest"), "China");
    assert.equal(url.searchParams.get("interest"), `China: ${CHINA_OFFERS[index].title}`);
  });
  assert.match(html, /additional 50%, subject to availability/);
  assert.doesNotMatch(html, /Canton Fair|520,000|scholarship|education|4,\d00,000/i);
});

test("three real packages have exact destinations, total days and per-person pricing without inherited terms", () => {
  assert.deepEqual(multiDestination.map((trip) => trip.price), [5500000, 5500000, 5500000]);
  assert.deepEqual(multiDestination.map((trip) => trip.days), [11, 11, 10]);
  assert.deepEqual(multiDestination.map((trip) => trip.journey.filter((card) => card.kind === "destination").map((card) => card.days)), [[5,1,5],[4,3,4],[5,5]]);
  multiDestination.forEach((trip) => {
    assert.equal(trip.journey.filter((card) => card.kind === "destination").reduce((sum, card) => sum + card.days, 0), trip.days);
    assert.equal(sales.campaignDeposit(trip), null);
    assert.equal(trip.firstPaymentDate, undefined);
    assert.equal(trip.balanceDate, undefined);
    assert.equal(trip.inclusionsConfirmed, true);
    assert.match(trip.dateLabel, /2027/); assert.doesNotMatch(trip.slug, /2026|2027|december/);
  });
});
test("search handles accents, countries, one-day stops and multiple terms", () => {
  assert.equal(filterLegacy({ ...empty, q: "Cancun" })[0].slug, "cancun-cabo");
  assert.equal(filterLegacy({ ...empty, q: "Mexico" }).length, 1);
  assert.equal(filterLegacy({ ...empty, q: "Malaysia" }).length, 1);
  assert.equal(filterLegacy({ ...empty, q: "Thailand Vietnam" }).length, 1);
  assert.equal(filterLegacy({ ...empty, q: "New Zealand" }).length, 0);
});
test("facets OR within a group and AND across groups, with honest region taxonomy", () => {
  assert.equal(filterLegacy({ ...empty, countries: ["Singapore", "Vietnam"] }).length, 2);
  assert.equal(filterLegacy({ ...empty, countries: ["Mexico"], regions: ["Asia"] }).length, 0);
  assert.equal(filterLegacy({ ...empty, regions: ["Asia"] }).length, 2);
  assert.equal(filterLegacy({ ...empty, regions: ["Africa"] }).length, 3);
  assert.equal(filterLegacy({ ...empty, regions: ["North America"] })[0].countries[0], "Mexico");
});
test("budget compares the whole per-person amount and validates reversed limits", () => {
  assert.equal(filterLegacy({ ...empty, min: "5500000", max: "5500000" }).length, 3);
  assert.equal(filterLegacy({ ...empty, max: "5499999" }).length, 3);
  assert.match(catalogue.tripBudgetError({ ...empty, min: "7000000", max: "6000000" }), /Minimum budget/);
  assert.equal(filterLegacy({ ...empty, min: "7000000", max: "6000000" }).length, 0);
});
test("sorts are stable and do not fabricate exact departure dates", () => {
  const slugs = trips => trips.map(trip => trip.slug);
  assert.deepEqual(slugs(filterLegacy(empty)), slugs(legacy));
  assert.deepEqual(slugs(filterLegacy({ ...empty, sort: "price-low" })), slugs(legacy));
  assert.deepEqual(slugs(filterLegacy({ ...empty, sort: "price-high" })), slugs([...multiDestination, ...sales.featuredCampaigns]));
  assert.deepEqual(slugs(filterLegacy({ ...empty, sort: "month" })), slugs([...multiDestination.slice(0, 2), ...sales.featuredCampaigns, multiDestination[2]]));
  const changed = multiDestination.map((trip, index) => ({ ...trip, price: [9,4,6][index] }));
  assert.deepEqual(catalogue.filterTrips({ ...empty, sort: "price-low" }, changed).map((trip) => trip.price), [4,6,9]);
});
test("URL state round-trips, excludes unknown facets, deduplicates and bounds input", () => {
  const filters = { ...empty, q: "Cancún", countries: ["Mexico"], regions: ["North America"], min: "5000000", max: "7000000", sort: "price-low" };
  assert.deepEqual(catalogue.parseTripFilters(catalogue.tripFilterParams(filters)), filters);
  const invalid = catalogue.parseTripFilters(new URLSearchParams("country=Mexico&country=Mexico&country=Atlantis&region=Moon&min=-3&max=abc&sort=hack"));
  assert.deepEqual(invalid.countries, ["Mexico"]); assert.deepEqual(invalid.regions, []); assert.equal(invalid.min, ""); assert.equal(invalid.max, ""); assert.equal(invalid.sort, "recommended");
});
test("catalogue SSR exposes all twelve campaigns with trip links, native forms and approved logo", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: empty }));
  assert.equal((html.match(/<article\b/g) ?? []).length, 12);
  assert.equal((html.match(/>View trip /g) ?? []).length, 13);
  const packages = html.slice(0, html.indexOf('id="gpt-china-catalogue"'));
  assert.doesNotMatch(packages, /Explore gallery/);
  assert.match(html, /12 campaigns found/);
  assert.match(html, /src="\/brand\/gpt_logo_h_color.png"/);
  assert.match(html, /method="get"/); assert.match(html, /name="sort"/);
  assert.match(html, /id="gpt-trip-filter-dialog"/);
  assert.doesNotMatch(html, /₦6,500,000|US\$|(?<!3)1 December|50% deposit|—/);
});
test("no-results keeps filters and offers clear recovery and the prefilled qualification form", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: { ...empty, regions: ["Oceania"] } }));
  assert.equal((html.match(/<article\b/g) ?? []).length, 0);
  assert.match(html, /No promo trip in Oceania yet/); assert.match(html, /0 campaigns found/);
  assert.match(html, /href="\/plan\?interest=/); assert.match(html, /Clear filters/);
  assert.match(html, /Oceania/);
});
test("typed countries without a campaign get a named recovery and prefilled form", () => {
  for (const [q, country] of [["Algeria", "Algeria"], [" aLgErIa ", "Algeria"], ["Japan", "Japan"]]) {
    const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: { ...empty, q } }));
    assert.equal((html.match(/<article\b/g) ?? []).length, 0);
    assert.ok(html.includes(`No promo trip to ${country} yet.`));
    assert.match(html, /We plan trips anywhere\./);
    const href = html.match(/href="([^"]+)">Plan your trip to /)?.[1];
    assert.ok(href);
    const url = new URL(href.replaceAll("&amp;", "&"), "https://example.test");
    assert.equal(url.pathname, "/plan");
    assert.deepEqual(url.searchParams.getAll("dest"), [country]);
    assert.equal(url.searchParams.get("interest"), `A trip to ${country}`);
  }
  assert.deepEqual(catalogue.tripEnquiryCountries({ ...empty, q: "Niger" }), ["Niger"]);
  assert.deepEqual(catalogue.tripEnquiryCountries({ ...empty, q: "Antigua and Barbuda" }), ["Antigua and Barbuda"]);
  assert.deepEqual(catalogue.tripEnquiryCountries({ ...empty, q: "Alger" }), []);
  assert.deepEqual(catalogue.tripEnquiryCountries({ ...empty, q: "quiet beaches" }), []);
  assert.deepEqual(catalogue.tripEnquiryCountries({ ...empty, q: "Algeria", countries: ["Japan"] }), ["Japan"]);
});
test("every new sales page has 5.5m sharing pricing, correct cards, compact logo and contextual back navigation with current payment terms", () => {
  for (const campaign of multiDestination) {
    const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign }));
    assert.match(html, /₦5,500,000/); assert.match(html, /per person sharing/);
    assert.match(html, /id="gpt-campaign-brand-link"[^>]*href="\/"/);
    assert.match(html, /id="gpt-campaign-back"[^>]*href="\/campaigns"/);
    assert.match(html, /Separate quote/); assert.match(html, /Not what you had in mind/);
    assert.doesNotMatch(html, /An earlier campaign|Back to home|All trips|50%|(?<!3)1 December|₦6,500,000|\b1 days\b|—/);
    assert.equal((html.match(/data-campaign-card="true"/g) ?? []).length, campaign.journey.length);
  }
});
test("galleries use only distinct supplied images, accurate dimensions and provenance", async () => {
  const sharp = require("sharp");
  for (const gallery of catalogue.TRIP_GALLERIES) {
    assert.ok(gallery.gallery.length >= 1);
    assert.equal(new Set(gallery.gallery.map((image) => image.src)).size, gallery.gallery.length);
    for (const image of gallery.gallery) {
      const file = resolve(site, "public", image.src.slice(1)); assert.ok(existsSync(file));
      const metadata = await sharp(file).metadata();
      assert.ok(Math.abs(image.aspectRatio - metadata.width / metadata.height) < .001, image.src);
      if (image.src.includes("gpt_package")) assert.equal(image.illustrative, !/gpt_package_(02_vietnam|03_cabo)_cover/.test(image.src));
    }
  }
});

test("handled diagrams have one real icon and connector per service, for four or five inclusions", () => {
  const withoutTransfers = { ...sales.campaigns[0], services: sales.campaigns[0].services.filter(service => service.id !== "transfers") };
  for (const campaign of [...sales.campaigns, ...sales.historicalCampaigns, withoutTransfers]) {
    const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign }));
    const diagram = html.match(/<div class="diagram"[\s\S]*?<p class="diagramResult"/)?.[0];
    if (!campaign.services.length) { assert.equal(diagram, undefined); continue; }
    assert.ok(diagram);
    const count = campaign.services.length;
    assert.ok(diagram.includes(`data-service-count="${count}"`));
    assert.ok(diagram.includes(`--service-count:${count}`));
    const tiles = [...diagram.matchAll(/<li class="serviceTile">([\s\S]*?)<\/li>/g)];
    assert.equal(tiles.length, count);
    for (const tile of tiles) assert.match(tile[1], /<svg[^>]*>[\s\S]*?<path d="[^"]+"/);
    assert.equal((diagram.match(/data-campaign-connector="desktop"/g) ?? []).length, count);
    assert.equal((diagram.match(/data-campaign-connector="mobile"/g) ?? []).length, count);
    assert.doesNotMatch(diagram, /NaN|undefined/);
    if (campaign.services.some(service => service.id === "transfers")) assert.match(diagram, />Transfers</);
    else assert.doesNotMatch(diagram, />Transfers</);
  }
  const css = readFileSync(resolve(site, "components/gpt_campaign_sales/gpt_CampaignSalesPage.module.css"), "utf8");
  assert.match(css, /repeat\(var\(--service-count\), minmax\(0, 1fr\)\)/);
  assert.match(css, /\.diagram\[data-service-count="4"\] \.serviceTile:nth-child\(n\) \{ grid-column: span 3/);
});

test("each package card explains the full package before its localized price", () => {
  const html = renderToStaticMarkup(React.createElement(TripsIndex, { initialFilters: empty }));
  for (const trip of legacy) {
    assert.equal(catalogue.tripPackageInclusions(trip), "Flights, stays, tours & transfers");
    assert.ok(trip.services.some(service => service.id === "transfers"));
    assert.match(trip.handledDescription, /transfers/);
    const card = html.slice(html.indexOf(`data-trip-card="${trip.slug}"`)).split("</article>")[0];
    assert.match(card, /Flights, stays, tours &amp; transfers/);
    const lead = trip.priceFrom ? "From" : "All for";
    assert.ok(card.indexOf("Flights, stays") < card.indexOf(lead));
    assert.ok(card.indexOf(lead) < card.indexOf('class="cardPrice"'));
    assert.ok(card.includes(trip.priceBasis ?? "per person"));
    assert.doesNotMatch(card, /—|&mdash;|&#8212;/);
  }
  assert.equal(catalogue.tripPackageInclusions({ ...sales.campaigns[0], inclusionsConfirmed: false }), "");
  assert.equal(catalogue.tripPackageInclusions({ ...sales.campaigns[0], services: sales.campaigns[0].services.filter(service => service.id !== "transfers") }), "Flights, stays & tours");
});

test("spotlight title uses two controlled desktop lines with natural mobile word wrapping", () => {
  const data = load(resolve(site, "data/gpt_campaigns.ts"));
  const { default: Spotlight } = load(resolve(site, "components/gpt_CampaignSpotlightsSection.tsx"));
  assert.deepEqual(data.CAMPAIGNS.find(entry => entry.slug === "thailand-malaysia-singapore").titleLines, ["Thailand, Malaysia", "& Singapore"]);
  const html = renderToStaticMarkup(React.createElement(Spotlight));
  assert.deepEqual(data.CAMPAIGNS.slice(0, sales.campaigns.length).map(entry => entry.slug), sales.campaigns.map(entry => entry.slug));
  const featured = new Set(["zanzibar", "egypt", "morocco"]);
  sales.campaigns.forEach(trip => {
    assert.equal(html.includes(`href="/campaigns/${trip.slug}"`), featured.has(trip.slug));
    assert.ok(!html.includes(`href="/campaigns/${trip.slug}/gallery"`));
  });
  assert.deepEqual(data.CAMPAIGNS.slice(sales.campaigns.length).map(entry => entry.slug), ["china"]);
  const first = html.match(/<h3[^>]*aria-label="A week in Zanzibar"[\s\S]*?<\/h3>/)?.[0];
  assert.ok(first);
  assert.equal((first.match(/class="titleMask"/g) ?? []).length, 1);
  assert.equal((first.match(/class="titleWord"/g) ?? []).length, 4);
  assert.match(html, />View trip /); assert.doesNotMatch(html, /Explore gallery/);
  const css = readFileSync(resolve(site, "components/gpt_CampaignExperience.module.css"), "utf8");
  assert.match(css, /\.titleWord \{ display: inline-block; white-space: nowrap;/);
  assert.doesNotMatch(css, /\.titleLine \{[^}]*white-space: nowrap/);
  assert.match(css, /\.campaignTitle \{[^}]*line-height: 1\.04/);
  assert.match(css, /\.controls \{[^}]*bottom: 6px/);
  assert.match(css, /\.controls \{ position: static; grid-area: 3 \/ 1/);
});
test("mobile source contract keeps two columns, readable facts, full-size actions and reduced-motion fallback", () => {
  const css = readFileSync(resolve(directory, "gpt_TripsIndex.module.css"), "utf8");
  assert.match(css, /min-height: calc\(100svh - 96px\)/); assert.match(css, /repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.navWrap \{ height: 96px/);
  assert.match(css, /min-height: 46px/); assert.match(css, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(css, /text-overflow:\s*ellipsis|line-clamp/);
});
test("catalogue snapshots retain query, source focus and scroll without retaining personal data", () => {
  const storage = new Map();
  global.window = { sessionStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) }, location: { pathname: "/campaigns", search: "?country=Mexico", hash: "#gpt-trip-catalogue" }, scrollY: 850, innerWidth: 1440, innerHeight: 900 };
  global.document = { querySelector: () => ({ getBoundingClientRect: () => ({ top: 410 }) }) };
  returns.saveTripsReturn("#gpt-trip-catalogue-cancun-cabo");
  const snapshot = returns.readTripsReturn(); assert.equal(snapshot.y, 850); assert.equal(snapshot.viewportY, 410);
  assert.equal(returns.tripsDestination("/campaigns"), "/campaigns?country=Mexico#gpt-trip-catalogue");
  returns.saveGalleryReturn("#gpt-gallery-catalogue-cancun-cabo", "/campaigns/cancun-cabo/gallery");
  assert.equal(returns.readGalleryReturn().galleryPath, "/campaigns/cancun-cabo/gallery");
  const campaignPath = "/campaigns/cancun-cabo";
  returns.saveCampaignReturn(campaignPath, "#gpt-trip-catalogue-cancun-cabo");
  const origin = returns.readCampaignReturn(campaignPath);
  assert.equal(origin.href, "/campaigns?country=Mexico#gpt-trip-catalogue");
  assert.equal(origin.y, 850);
  assert.equal(origin.selector, "#gpt-trip-catalogue-cancun-cabo");
  assert.equal(returns.readCampaignReturn("/campaigns/thailand-malaysia-singapore"), null);
  window.location.pathname = `${campaignPath}/gallery`;
  returns.saveCampaignReturn(campaignPath);
  assert.deepEqual(returns.readCampaignReturn(campaignPath), origin, "Gallery return must retain the original entry page");
  window.location.pathname = "/"; window.location.search = ""; window.location.hash = "";
  returns.saveCampaignReturn(campaignPath, "#gpt-spotlight-trip");
  assert.equal(returns.readCampaignReturn(campaignPath).href, "/");
  window.location.pathname = "//external.example";
  returns.saveCampaignReturn(campaignPath);
  assert.equal(returns.readCampaignReturn(campaignPath), null, "Never return to an external URL");
  returns.clearTripsReturn(); returns.clearGalleryReturn(); assert.equal(returns.readTripsReturn(), null);
  delete global.window; delete global.document;
});

test("sales heading rhythm beats the page reset and preserves mobile spacing", () => {
  const css = readFileSync(resolve(site, "components/gpt_campaign_sales/gpt_CampaignSalesPage.module.css"), "utf8");
  const heading = css.match(/\.heroCopy \.heroTitle\s*\{([\s\S]*?)\}/)?.[1];
  assert.ok(heading);
  assert.match(heading, /line-height:\s*1\.04/);
  assert.match(heading, /margin:\s*0 0 clamp\(22px/);
  assert.match(css, /\.heroCopy \.heroTitle \{ order: 2;[^}]*line-height: 1\.05;[^}]*margin: 16px 0 0/);
  assert.match(css, /\.backLink[^}]*min-height: 48px/);
  assert.match(css, /\.backIcon \{ transition: none;/);
});

test("developer pack publishes twelve unique QR routes and keeps the old Mexico alias", () => {
  const slugs = ['morocco', 'egypt', 'zanzibar', 'valentines-dubai-qatar', 'valentines-singapore', 'canton-fair-2027', 'china-scholarship', 'thailand-malaysia-singapore', 'thailand-cambodia-vietnam', 'cancun-cabo', 'wyd-seoul-2027', 'seoul-qatar-retreat'];
  assert.equal(sales.campaigns.length, 12);
  assert.equal(new Set(sales.campaigns.map(item => item.slug)).size, 12);
  assert.deepEqual([...sales.campaigns.map(item => item.slug)].sort(), [...slugs].sort());
  assert.equal(sales.getCampaign('cancun-cabo-san-lucas').slug, 'cancun-cabo');
  const sitemap = readFileSync(resolve(site, 'public/gpt_sitemap.xml'), 'utf8');
  slugs.forEach(slug => assert.ok(sitemap.includes(`/campaigns/${slug}</loc>`)));
  assert.doesNotMatch(sitemap, /cancun-cabo-san-lucas/);
  const config = load(resolve(site, 'components/gpt_plan/gpt_planConfig.ts'));
  const llms = readFileSync(resolve(site, 'public/gpt_llms.txt'), 'utf8');
  for (const retired of ['seoul-thailand-retreat', 'seoul-thailand-qatar-retreat']) {
    assert.equal(sales.getCampaign(retired), undefined);
    assert.ok(!config.BOOKABLE_CAMPAIGNS.some(item => item.id === retired));
    assert.ok(!sitemap.includes(retired));
    assert.ok(!llms.includes(retired));
  }
});

test("developer pack has naira prices, starting prices and specific payment terms", () => {
  for (const slug of ['morocco', 'egypt', 'zanzibar']) {
    const offer = sales.getCampaign(slug);
    assert.equal(offer.price, 3000000); assert.equal(offer.priceFrom, true);
    assert.match(offer.paymentNote, /two instalments/); assert.doesNotMatch(offer.paymentNote, /deadline|2027/);
  }
  assert.equal(sales.getCampaign('valentines-dubai-qatar').price, 6600000);
  assert.equal(sales.getCampaign('valentines-singapore').price, 3999000);
  for (const [slug, price] of [['wyd-seoul-2027', 5250000], ['seoul-qatar-retreat', 6750000]]) assert.equal(sales.getCampaign(slug).price, price);
  for (const offer of sales.campaigns) {
    assert.notEqual(offer.baseCurrency, 'USD', offer.slug);
    if (offer.kind !== 'visa') assert.equal(offer.priceBasis, 'per person sharing', offer.slug);
  }
  for (const slug of ['cancun-cabo', 'thailand-malaysia-singapore', 'thailand-cambodia-vietnam']) {
    assert.equal(sales.getCampaign(slug).firstPaymentDate, undefined);
    assert.equal(sales.getCampaign(slug).balanceDate, undefined);
  }
});

test("every pack page omits flyers and keeps the visa notice with the twelve-day retreat split", () => {
  for (const campaign of sales.campaigns) {
    const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign }));
    if (campaign.flyer) {
      assert.ok(existsSync(resolve(site, 'public' + campaign.flyer.src)));
      assert.ok(!html.includes(campaign.flyer.src));
    }
    assert.doesNotMatch(html, /gpt-campaign-flyer-heading|The campaign flyer|Open full-size flyer/);
    assert.match(html, /Visa decisions rest with each embassy/);
    assert.doesNotMatch(html, /null days|undefined|NaN|\b0 days\b|—/);
    if (campaign.slug.includes('seoul')) assert.match(html, /independent of the (?:World Youth Day|WYD) organisers/);
    if (campaign.slug.includes('retreat')) {
      assert.equal(campaign.days, 12);
      assert.deepEqual(campaign.journey.map(card => card.days), [9, 3]);
      assert.equal(campaign.inclusionsConfirmed, false);
      assert.match(html, /10 to 12 August 2027/); assert.doesNotMatch(html, /to be confirmed/);
      assert.doesNotMatch(html, /data-service-count=/);
    }
  }
});

test("Canton Fair is a visa offer and routes to visa support, not a full-trip enquiry", () => {
  const campaign = sales.getCampaign('canton-fair-2027');
  assert.equal(campaign.kind, 'visa'); assert.equal(campaign.days, null);
  assert.deepEqual(campaign.offers.map(offer => offer.price), [300000, 600000]);
  const url = new URL(sales.applyUrl(sales.campaignInterest(campaign), campaign), 'https://www.topnomads.com');
  assert.equal(url.searchParams.get('type'), 'visa'); assert.equal(url.searchParams.get('dest'), 'China');
  const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign }));
  assert.match(html, /Embassy fees are extra/); assert.match(html, /Rush support adds 50%/);
  assert.match(html, /quoted|arranged separately/);
  const config = load(resolve(site, 'components/gpt_plan/gpt_planConfig.ts'));
  assert.ok(!config.BOOKABLE_CAMPAIGNS.some(item => item.id === campaign.slug));
});

test("China scholarship is naira visa support with no guarantee and no fair wording", () => {
  const campaign = sales.getCampaign('china-scholarship');
  assert.equal(campaign.kind, 'visa'); assert.equal(campaign.price, 4420000);
  const url = new URL(sales.applyUrl(sales.campaignInterest(campaign), campaign), 'https://www.topnomads.com');
  assert.equal(url.searchParams.get('type'), 'visa'); assert.equal(url.searchParams.get('dest'), 'China');
  const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign }));
  assert.match(html, /₦4,420,000/); assert.match(html, /No scholarship, school place or visa is guaranteed/);
  assert.doesNotMatch(html, /fair phase|Guangzhou|Embassy fees/i);
});

test("mixed-currency budgets use a common display basis rather than comparing raw dollars and naira", () => {
  const pricing = { currency: 'NGN', ngnRate: 1, usdRate: 1500, updatedAt: null };
  const filtered = catalogue.filterTrips({ ...empty, min: '6500000', max: '6700000' }, sales.campaigns, pricing);
  assert.deepEqual(filtered.map(item => item.slug), ['valentines-dubai-qatar']);
  const sorted = catalogue.filterTrips({ ...empty, sort: 'price-low' }, sales.campaigns, pricing);
  assert.equal(sorted[0].slug, 'canton-fair-2027');
  assert.equal(sorted.at(-1).slug, 'seoul-qatar-retreat');
});
