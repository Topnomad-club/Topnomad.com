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

// Render the actual server components without a browser or an on-disk build.
// Only framework image/navigation/motion boundaries are replaced, not request UI.
function load(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = { exports: {} };
  cache.set(filename, module);
  const source = readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    fileName: filename,
  }).outputText;
  function localRequire(id) {
    if (id.endsWith(".module.css")) return { __esModule: true, default: new Proxy({}, { get: (_, key) => key }) };
    if (id === "next/image") return { __esModule: true, default: ({ fill, preload, quality, ...props }) => React.createElement("img", props) };
    if (id.endsWith("gpt_CampaignMotion")) return { CampaignMotion: ({ children }) => children };
    if (id.endsWith("gpt_TransitionLink")) return { __esModule: true, default: ({ children, returnToSource, ...props }) => React.createElement("a", props, children) };
    if (id === "gsap") return { __esModule: true, default: {} };
    if (id === "gsap/ScrollTrigger") return { ScrollTrigger: {} };
    if (id.startsWith(".") || id.startsWith("@/")) {
      const base = id.startsWith("@/") ? resolve(site, id.slice(2)) : resolve(dirname(filename), id);
      const target = extname(base) ? base : [base + ".ts", base + ".tsx"].find(existsSync);
      assert.ok(target, `Cannot resolve ${id}`);
      return load(target);
    }
    return require(id);
  }
  vm.runInThisContext(`(function(require, module, exports) {${compiled}\n})`, { filename })(localRequire, module, module.exports);
  return module.exports;
}

const requests = load(resolve(directory, "gpt_campaignRequests.ts"));
const sales = load(resolve(directory, "gpt_salesCampaigns.ts"));
const { CampaignRequest } = load(resolve(directory, "gpt_CampaignRequest.tsx"));
const { CampaignSalesPage } = load(resolve(directory, "gpt_CampaignSalesPage.tsx"));
const { default: SiteFooter } = load(resolve(site, "components/gpt_SiteFooter.tsx"));
const { CurrencyProvider } = load(resolve(site, "components/gpt_currency/gpt_Currency.tsx"));
function renderToStaticMarkup(element) { return renderMarkup(React.createElement(CurrencyProvider, { pricing: { currency: "NGN", ngnRate: 1, usdRate: 1500, updatedAt: null } }, element)); }
const draft = JSON.parse(readFileSync(resolve(site, "../gpt_CampaignCollectionToImplement/gpt_Trips-Index/gpt_packages.draft.json"), "utf8"));
const original = sales.historicalCampaigns[0];
const fixtures = draft.packages.map((item) => ({
  ...original,
  title: item.title,
  dateLabel: item.departureMonths.join(" / "),
  price: item.priceAmount,
  days: item.totalDays,
  journey: [...item.destinations.map((destination, index) => ({
    id: `destination-${index}`,
    kind: "destination",
    title: destination.place ?? destination.country,
    days: destination.days,
    description: "",
    surface: "savanna",
  })), { id: "summary", kind: "summary", title: "One journey", days: item.totalDays, surface: "gold", description: "" }],
}));

test("every package offers the full journey and each actual destination, never the summary", () => {
  fixtures.forEach((campaign, index) => {
    const options = requests.campaignRequestOptions(campaign);
    assert.equal(options.length, draft.packages[index].destinations.length + 1);
    assert.equal(options[0].kind, "full");
    assert.ok(options.every((option) => option.id !== "summary"));
    campaign.journey.filter((item) => item.kind === "destination").forEach((destination, position) => {
      const option = options[position + 1];
      assert.equal(option.title, `${destination.title} only`);
      assert.ok(option.message.includes(`plan a trip to ${destination.title} only`));
      assert.ok(option.message.includes(campaign.title));
      assert.match(option.message, /separate per-person quote/);
      assert.doesNotMatch(option.message, /₦|6,500,000|deposit|2027/);
    });
  });
});

test("Malaysia's one-day stay is a starting point, not a guaranteed standalone itinerary", () => {
  const option = requests.campaignRequestOptions(fixtures[0]).find((item) => item.title === "Malaysia only");
  assert.match(option.detail, /^1 day in the listed package$/);
  assert.match(option.message, /1 day is a starting point/);
  assert.match(option.message, /confirm dates, availability/);
});

test("full request keeps supplied date context without inventing a new departure year", () => {
  assert.match(requests.campaignRequestOptions(original)[0].message, /December 2026/);
  assert.match(requests.campaignRequestOptions(fixtures[1])[0].message, /February \/ March/);
  assert.doesNotMatch(requests.campaignRequestOptions(fixtures[1])[0].message, /2026|2027|separate per-person quote/);
});

test("native form renders a single default and preserves form-first GET submission without JavaScript", () => {
  for (const campaign of fixtures) {
    const html = renderToStaticMarkup(React.createElement(CampaignRequest, { campaign }));
    const radios = html.match(/<input\b(?=[^>]*type="radio")[^>]*>/g) ?? [];
    assert.equal(radios.length, campaign.journey.length);
    assert.equal(radios.filter((radio) => /checked=""/.test(radio)).length, 1);
    assert.ok(radios.every((radio) => /name="destination"/.test(radio) && /required=""/.test(radio)));
    assert.match(html, /action="\/plan"/);
    assert.match(html, /method="get"/);
    assert.doesNotMatch(html, /target="_blank"|action="https:\/\/wa/);
    assert.match(html, /₦6,500,000/);
    assert.match(html, /per person/);
    assert.match(html, /A destination-only trip needs a separate quote/);
    assert.match(html, /Nothing is booked automatically/);
    for (const option of requests.campaignRequestOptions(campaign)) {
      const submission = new URL(requests.campaignRequestEndpoint(campaign));
      submission.search = new URLSearchParams({ text: option.message }).toString();
      assert.equal(submission.searchParams.get("text"), option.message);
      assert.equal(submission.hostname, "wa.me");
    }
  }
});

test("custom trip action carries context and no arbitrary quote, date, or reservation claim", () => {
  const url = new URL(requests.campaignCustomTripUrl(fixtures[2]), "https://topnomads.club");
  assert.equal(url.origin, "https://topnomads.club");
  assert.equal(url.pathname, "/plan");
  assert.match(url.searchParams.get("interest"), /Cancún & Cabo San Lucas/);
  assert.match(url.searchParams.get("interest"), /different trip/);
  assert.ok(url.searchParams.get("interest"));
  assert.doesNotMatch(url.searchParams.get("interest"), /2027|₦|reserved|confirmed booking/);
});

test("invalid contact destinations fail safely rather than becoming malformed outgoing links", () => {
  for (const number of ["", "+2349124868201", "123", "2349?text=wrong", "02349124868201"]) {
    assert.throws(() => requests.campaignRequestEndpoint({ ...original, whatsappNumber: number }), /valid WhatsApp number/);
  }
});

test("template has a valid request anchor, custom trip action, home control and campaign footer", () => {
  const html = renderToStaticMarkup(React.createElement(CampaignSalesPage, { campaign: original }));
  assert.equal((html.match(/<main\b/g) ?? []).length, 1);
  assert.equal((html.match(/<footer\b/g) ?? []).length, 1);
  assert.match(html, /href="#gpt-campaign-your-way"/);
  assert.match(html, /id="gpt-campaign-your-way"/);
  assert.doesNotMatch(html, /Back to home|All trips|An earlier campaign/);
  assert.match(html, /src="\/brand\/gpt_logo_h_color.png"/);
  assert.match(html, /id="gpt-campaign-brand-link"[^>]*href="\/"/);
  assert.doesNotMatch(html, /<span>Top Nomad<\/span>/);
  assert.match(html, /Not what you had in mind\?/);
  assert.match(html, /Plan your trip/);
  assert.doesNotMatch(html, /href="#journeys"|href="#campaign-spotlights"|href="#top-nomad-standard"/);
  assert.doesNotMatch(html, /—/);
});

test("homepage footer defaults retain original section navigation and plan route", () => {
  const html = renderToStaticMarkup(React.createElement(SiteFooter));
  assert.match(html, /href="\/campaigns"/);
  assert.match(html, /href="#campaign-spotlights"/);
  assert.match(html, /href="#top-nomad-standard"/);
  assert.match(html, /href="\/plan"/);
});

test("confirmed per-person amounts do not fabricate a year or mutate the historical campaign", () => {
  for (const item of draft.packages) {
    assert.equal(item.priceAmount, 6500000);
    assert.equal(item.priceUnit, "per_person");
    assert.equal(item.departureYear, null);
    assert.equal(item.publishable, true);
    assert.ok(item.publicSlug && !/2026|2027/.test(item.publicSlug));
  }
  assert.equal(original.slug, "singapore-thailand-december-2026");
  assert.equal(original.price, 5500000);
});

test("request controls have static, focus-visible, touch-sized and reduced-motion styles", () => {
  const css = readFileSync(resolve(directory, "gpt_CampaignRequest.module.css"), "utf8");
  assert.match(css, /min-height: 52px/);
  assert.match(css, /input:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /max-width: 767px/);
  assert.doesNotMatch(css, /opacity:\s*0\b|visibility:\s*hidden/);
});
