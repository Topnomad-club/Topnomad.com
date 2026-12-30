import assert from "node:assert/strict";
import { get as httpGet } from "node:http";
import { get as httpsGet } from "node:https";

const canonicalOrigin = "https://www.topnomads.com";
const base = new URL(process.env.GPT_SEO_URL ?? canonicalOrigin);
const preview = process.env.GPT_SEO_MODE === "preview";
const headers = { "user-agent": "Twitterbot/1.0", "cache-control": "no-cache" };
if (process.env.GPT_SEO_HOST) headers.host = process.env.GPT_SEO_HOST;

let checks = 0;
let failures = 0;
async function check(name, callback) {
  checks += 1;
  try { await callback(); console.log(`PASS ${name}`); }
  catch (error) { failures += 1; console.error(`FAIL ${name}: ${error.message}`); }
}

const responses = new Map();
function readWithHost(url) {
  // Use Node's HTTP client for virtual-host tests; fetch can replace Host.
  const get = url.protocol === "https:" ? httpsGet : httpGet;
  return new Promise((resolve, reject) => {
    get(url, { headers, signal: AbortSignal.timeout(20_000) }, response => {
      const responseHeaders = new Headers();
      for (const [key, value] of Object.entries(response.headers)) {
        if (value !== undefined) responseHeaders.set(key, Array.isArray(value) ? value.join(", ") : value);
      }
      const chunks = [];
      response.setEncoding("utf8");
      response.on("data", chunk => chunks.push(chunk));
      response.on("error", reject);
      response.on("end", () => resolve({ status: response.statusCode, headers: responseHeaders, body: chunks.join("") }));
    }).on("error", reject);
  });
}
function read(path) {
  if (!responses.has(path)) responses.set(path, (async () => {
    const url = new URL(path, base);
    if (headers.host) return readWithHost(url);
    const response = await fetch(url, { headers, redirect: "manual", signal: AbortSignal.timeout(20_000) });
    return { status: response.status, headers: response.headers, body: await response.text() };
  })());
  return responses.get(path);
}

function decode(text) {
  return text.replace(/&(?:amp|quot|lt|gt|#39|#x27);/g, entity => ({
    "&amp;": "&", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&#39;": "'", "&#x27;": "'",
  })[entity]);
}
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)')/g)]
      .map(([, key, double, single]) => [key.toLowerCase(), decode(double ?? single)])));
}
function inspect(body) {
  const head = body.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const markup = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const metas = tags(head, "meta");
  const canonical = tags(head, "link").filter(tag => tag.rel === "canonical").map(tag => tag.href);
  const links = tags(markup, "a").map(tag => tag.href).filter(href => href?.startsWith("/") && !href.startsWith("//"));
  const structured = [...body.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(([, data]) => JSON.parse(data));
  return { markup, metas, canonical, links, structured, title: decode(head.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "") };
}
function directives(page, parsed) {
  return [page.headers.get("x-robots-tag"), ...parsed.metas.filter(tag => /^(?:robots|googlebot)$/i.test(tag.name)).map(tag => tag.content)]
    .filter(Boolean).join(", ");
}
const noindex = /\b(?:noindex|none)\b/i;
const catalogue = "/campaigns";
const isTripLink = path => /^\/campaigns\/(?!gpt_)[a-z\d]+(?:-[a-z\d]+)*$/.test(path);
const legalPaths = ["/privacy", "/terms"];
const expected = new Set(["/", catalogue, "/campaigns/china", ...legalPaths]);
const sitemapPaths = new Set();

await check("robots file and crawler access", async () => {
  const robots = await read("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(robots.body, /^user-agent:\s*\*/im);
  assert.doesNotMatch(robots.body, /^disallow:[ \t]*\/(?:campaigns(?:\/|[ \t]*$)|plan[ \t]*$|[ \t]*$)/im);
  if (preview) assert.doesNotMatch(robots.body, /^sitemap:/im);
  else assert.match(robots.body, /^sitemap:\s*https:\/\/www\.topnomads\.com\/sitemap\.xml\s*$/im);
});
await check("sitemap serves only canonical public pages", async () => {
  const sitemap = await read("/sitemap.xml");
  if (preview) {
    assert.equal(sitemap.status, 404, "a preview should not publish a sitemap");
    return;
  }
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get("content-type") ?? "", /xml/i);
  for (const [, raw] of sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(decode(raw));
    assert.ok(!sitemapPaths.has(url.pathname), "duplicate sitemap URL");
    sitemapPaths.add(url.pathname);
    assert.equal(url.origin, canonicalOrigin);
    assert.equal(url.search + url.hash, "");
  }
  assert.ok(sitemapPaths.size >= 3, "sitemap lists fewer than three pages");
});

await check("raw homepage links to the catalogue and Plan My Trip", async () => {
  const page = await read("/");
  const { links } = inspect(page.body);
  assert.ok(links.includes(catalogue), "catalogue is not linked in server HTML");
  assert.ok(links.includes("/plan"), "Plan My Trip is not linked in server HTML");
  for (const path of legalPaths) assert.ok(links.includes(path), `${path} is not linked in server HTML`);
});
await check("raw catalogue links to campaign pages", async () => {
  const page = await read(catalogue);
  const { links } = inspect(page.body);
  const campaigns = links.filter(isTripLink);
  for (const path of campaigns) expected.add(path);
  assert.ok(campaigns.includes("/campaigns/china"), "China service page is not linked in server HTML");
  assert.ok(new Set(campaigns).size >= 3, "fewer than three crawlable campaign links");
});
await check("service details are discoverable in sitemap and linked from each other", async () => {
  const services = [...sitemapPaths].filter(path => /^\/services\/[a-z-]+$/.test(path));
  const entry = await read("/services/visa-assistance");
  assert.equal(entry.status, 200);
  const linked = new Set(["/services/visa-assistance", ...inspect(entry.body).links.filter(path => /^\/services\/[a-z-]+$/.test(path))]);
  assert.ok(linked.size >= 9);
  if (!preview) assert.deepEqual(services.sort(), [...linked].sort());
  for (const path of linked) expected.add(path);
});
if (!preview) await check("sitemap matches the discoverable public page set", () => {
  assert.deepEqual([...sitemapPaths].sort(), [...expected].sort());
});

const titles = new Set();
const descriptions = new Set();
for (const path of expected) {
  await check(`indexing, metadata and server content ${path}`, async () => {
    const page = await read(path);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type") ?? "", /text\/html/i);
    const parsed = inspect(page.body);
    assert.match(parsed.markup, /<html\b[^>]*\blang="en"/i);
    assert.equal(noindex.test(directives(page, parsed)), preview, "unexpected robots directive");
    assert.deepEqual(parsed.canonical.map(url => new URL(url).href), [canonicalOrigin + path], "missing or mismatched canonical");
    const description = parsed.metas.find(tag => tag.name === "description")?.content;
    assert.ok(parsed.title && description, "missing title or description");
    assert.ok(!titles.has(parsed.title) && !descriptions.has(description), "duplicate title or description");
    titles.add(parsed.title);
    descriptions.add(description);
    assert.equal(new URL(parsed.metas.find(tag => tag.property === "og:url")?.content).href, canonicalOrigin + path);
    assert.equal(parsed.metas.find(tag => tag.name === "twitter:card")?.content, "summary_large_image");
    const shareImage = new URL(parsed.metas.find(tag => tag.property === "og:image")?.content);
    assert.equal(shareImage.origin, canonicalOrigin);
    const image = await read(shareImage.pathname);
    assert.equal(image.status, 200);
    assert.match(image.headers.get("content-type") ?? "", /^image\//i);
    assert.equal((parsed.markup.match(/<h1(?:\s|>)/gi) ?? []).length, 1, "expected a single server-rendered H1");
    if (!preview) assert.ok(sitemapPaths.has(path), "indexable page is absent from sitemap");
  });

  await check(`server-rendered schema ${path}`, async () => {
    const { markup, structured } = inspect((await read(path)).body);
    const nodes = structured.flatMap(node => node["@graph"] ?? [node]);
    const type = path === "/" ? "WebSite" : path === catalogue ? "ItemList" : legalPaths.includes(path) ? "WebPage" : path.startsWith("/services/") || ["/campaigns/china", "/campaigns/canton-fair-2027", "/campaigns/china-scholarship"].includes(path) ? "Service" : "TouristTrip";
    assert.ok(nodes.some(node => node["@type"] === type), `missing ${type}`);
    if (path.startsWith("/services/")) {
      assert.ok(nodes.some(node => node["@type"] === "BreadcrumbList"), "missing service breadcrumbs");
      const link = tags(markup, "a").find(tag => tag.id === "gpt-service-enquiry");
      const enquiry = new URL(link?.href, canonicalOrigin);
      assert.equal(enquiry.pathname, "/plan");
      assert.ok(["trip", "visa", "service", "group"].includes(enquiry.searchParams.get("type")));
      assert.ok(enquiry.searchParams.get("interest"));
    }
    if (path === "/") assert.ok(nodes.some(node => node["@type"] === "TravelAgency"));
    const trip = path.startsWith("/campaigns/") && path !== "/campaigns/china" && nodes.find(node => ["TouristTrip", "Service"].includes(node["@type"]));
    if (trip) {
      const priceSpan = markup.match(/<span\b[^>]*data-gpt-currency="([A-Z]{3})"[^>]*>([^<]+)<\/span>/);
      assert.ok(priceSpan, "missing server-rendered trip price");
      const [, currency, priceText] = priceSpan;
      const offer = trip.offers;
      if (priceText === "Price on request") {
        assert.equal(offer, undefined, "schema contains a price hidden from the visitor");
      } else {
        const renderedCurrency = currency;
        assert.equal(offer?.priceCurrency, renderedCurrency, "schema currency differs from the rendered price");
        const formatted = currency === "NGN"
          ? `₦${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(offer.price ?? offer.lowPrice)}`
          : new Intl.NumberFormat("en-US", { style: "currency", currency: renderedCurrency, maximumFractionDigits: 0 }).format(offer.price ?? offer.lowPrice);
        assert.equal(decode(priceText), formatted, "schema amount differs from the rendered price");
      }
    }
    for (const node of nodes) {
      if (node.url) assert.equal(new URL(node.url).origin, canonicalOrigin);
      assert.ok(!("aggregateRating" in node), "unaudited aggregate rating");
    }
  });
}

for (const [path, target] of [["/trips", catalogue], ["/apply", "/plan"], ["/enquire?topic=visa", "/plan?interest=visa"]]) {
  await check(`legacy redirect ${path}`, async () => {
    const page = await read(path);
    assert.ok([301, 302, 307, 308].includes(page.status), "expected redirect");
    assert.equal(new URL(page.headers.get("location"), base).href, new URL(target, base).href);
    assert.equal((await read(target)).status, 200, "redirect target is not a direct 200");
  });
}
const privatePaths = ["/plan", "/services", "/tours", "/plan?interest=Inspection", "/campaigns?country=Japan", "/campaigns/gpt_trips/gallery?gpt_view=index",
  "/campaigns/gpt_plan/gallery?gpt_view=plan", "/campaigns/gpt_services/gallery?gpt_view=services", "/campaigns/visa-assistance/gallery?gpt_view=service", ...Array.from(expected).filter(isTripLink).map(path => `${path}/gallery`)];
for (const path of privatePaths) {
  await check(`noindex ${path}`, async () => {
    const page = await read(path);
    assert.equal(page.status, 200);
    const parsed = inspect(page.body);
    assert.match(directives(page, parsed), noindex);
    assert.ok(!sitemapPaths.has(path), "utility URL is listed in sitemap");
    if (path.startsWith("/campaigns?")) assert.deepEqual(parsed.canonical, [canonicalOrigin + catalogue]);
  });
}
await check("unknown campaign and gallery return real 404 responses", async () => {
  assert.equal((await read("/campaigns/gpt-seo-audit-no-such-trip")).status, 404);
  assert.equal((await read("/campaigns/gpt-seo-audit-no-such-trip/gallery")).status, 404);
  assert.equal((await read("/services/gpt-seo-no-such-service")).status, 404);
});
if (base.origin === canonicalOrigin) {
  await check("apex redirects directly to the canonical host", async () => {
    const response = await fetch("https://topnomads.com/campaigns", { headers, redirect: "manual", signal: AbortSignal.timeout(20_000) });
    assert.ok([301, 308].includes(response.status));
    assert.equal(response.headers.get("location"), canonicalOrigin + "/campaigns");
  });
}

console.log(`\n${checks - failures}/${checks} checks passed against ${base.origin} (${preview ? "preview" : "production"} expectations).`);
if (failures) process.exitCode = 1;
