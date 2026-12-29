import test from "node:test";
import assert from "node:assert/strict";

// HTTP/SSR verification only. This script never launches or attaches to a browser.
const base = process.env.GPT_TRIPS_VERIFY_URL ?? "http://localhost:3156";
const weekSlugs = ["zanzibar", "egypt", "morocco"];
const slugs = ["thailand-malaysia-singapore", "thailand-cambodia-vietnam", "cancun-cabo"];
const titles = ["Thailand, Malaysia & Singapore", "Thailand, Cambodia & Vietnam", "Cancún & Cabo San Lucas"];
async function page(path, status = 200) {
  const response = await fetch(new URL(path, base), { headers: { "x-gpt-test-country": "NG" }, redirect: "manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, status, path);
  const raw = await response.text();
  const html = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  assert.doesNotMatch(html, /Internal Server Error|Application error:/);
  return { response, html };
}
const articles = (html) => (html.match(/<article\b/g) ?? []).length;

test("catalogue serves twelve distinct campaigns with independent sales and gallery exits", async () => {
  const { html } = await page("/campaigns");
  assert.equal(articles(html), 12);
  assert.match(html, /Trips worth making/); assert.match(html, /12 campaigns found/);
  for (const slug of [...weekSlugs, ...slugs]) {
    assert.ok(html.includes(`href="/campaigns/${slug}"`));
    assert.ok(!html.includes(`href="/campaigns/${slug}/gallery"`));
  }
  assert.doesNotMatch(html, /₦6,500,000|December 2026 · Group trip|Trip title pending|Campaign media pending|—/);
});
test("server search, facets, amounts and zero-results all reflect the URL", async () => {
  for (const [query, count] of [["q=Cancun", 1], ["country=Mexico", 1], ["country=Malaysia", 1], ["region=Asia", 8], ["region=Africa", 3], ["region=Oceania", 0], ["country=Tanzania", 1], ["country=Mexico&region=Asia", 0], ["min=5500000&max=5500000", 3], ["sort=price-high", 12]]) {
    const { html } = await page(`/campaigns?${query}`);
    assert.equal(articles(html), count, query);
    assert.ok(html.includes(`${count} ${count === 1 ? "campaign" : "campaigns"} found`), query);
    if (!count) { assert.match(html, /No promo trip/); assert.match(html, /href="\/plan\?/); }
  }
  const { html } = await page("/campaigns?min=7000000&max=6000000");
  assert.match(html, /Minimum budget must not exceed maximum budget/);
});
test("all current package pages have the confirmed price, exact logo and minimal hero navigation", async () => {
  for (const [index, slug] of slugs.entries()) {
    const { html } = await page(`/campaigns/${slug}`);
    assert.match(html, /₦5,500,000/); assert.match(html, /per person sharing/);
    assert.match(html, /gpt_logo_h_color/); assert.match(html, /id="gpt-campaign-brand-link"[^>]*href="\/"/);
    assert.match(html, /id="gpt-campaign-back"[^>]*href="\/campaigns"/);
    assert.doesNotMatch(html, /returnToSource=/);
    assert.match(html, /Separate quote/); assert.match(html, /Not what you had in mind/);
    assert.ok(html.includes(titles[index].replaceAll("&", "&amp;")));
    assert.doesNotMatch(html, /All trips|Back to home|An earlier campaign|₦6,500,000|50% deposit|(?<!3)1 December|\b1 days\b|—/);
    assert.equal((html.match(/data-campaign-card="true"/g) ?? []).length, index === 2 ? 3 : 4);
    assert.match(html, /<footer\b/);
  }
});
test("the featured weeks have the confirmed shared-room price, terms, gallery and qualification link", async () => {
  for (const slug of weekSlugs) {
    const { html } = await page(`/campaigns/${slug}`);
    assert.match(html, /₦3,000,000<\/span><\/strong><span>per person sharing/);
    assert.match(html, /April 2027/);
    assert.match(html, /Pay in two instalments/);
    assert.match(html, /return international flights, minimum 4-star hotel accommodation, visa concierge/);
    assert.match(html, new RegExp(`type=campaign&amp;campaign=${slug}`));
    assert.doesNotMatch(html, /Prefer one destination|31 December 2026|visa is refused/);
    const gallery = await page(`/campaigns/${slug}/gallery`);
    assert.equal((gallery.html.match(/data-gallery-tile="true"/g) ?? []).length, 1);
  }
});
test("all three full-screen gallery routes expose distinct destination tiles and return controls", async () => {
  for (const [index, slug] of slugs.entries()) {
    const { html } = await page(`/campaigns/${slug}/gallery`);
    assert.match(html, /data-gpt-gallery="true"/);
    assert.match(html, /href="\/campaigns"/); assert.match(html, /> Back<\/a>/);
    assert.equal((html.match(/data-gallery-tile="true"/g) ?? []).length, index === 2 ? 2 : 3);
    const sources = [...html.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*draggable="false"/g)].map((match) => match[1]);
    assert.equal(new Set(sources).size, sources.length);
    assert.match(html, /AI-generated destination imagery/);
  }
});
test("aliases, old links and nonexistent offers resolve deliberately", async () => {
  const aliases = [["/campaigns/cancun-cabo-san-lucas", 307, "/campaigns/cancun-cabo"], ["/campaigns/cancun-cabo-san-lucas/gallery", 307, "/campaigns/cancun-cabo/gallery"], ["/trips", 308, "/campaigns"], ["/campaigns/singapore-thailand-december-2026", 307, `/campaigns/${slugs[0]}`], ["/campaigns/singapore-thailand-december-2026/gallery", 307, `/campaigns/${slugs[0]}/gallery`]];
  for (const [path, status, location] of aliases) {
    const { response } = await page(path, status); assert.equal(response.headers.get("location"), location);
  }
  for (const slug of ["seoul-thailand-retreat", "seoul-thailand-qatar-retreat"]) {
    for (const path of [`/campaigns/${slug}`, `/campaigns/${slug}/gallery`]) {
      const { response } = await page(path, 307);
      assert.equal(response.headers.get("location"), "/campaigns");
    }
  }
  await page("/campaigns/no-such-package", 404);
  await page("/campaigns/no-such-package/gallery", 404);
  for (const slug of ["turkey", "gambia"]) {
    await page(`/campaigns/${slug}`, 404);
    await page(`/campaigns/${slug}/gallery`, 404);
  }
});
test("legacy enquiry and apply links retain the enquiry context", async () => {
  const enquiry = await page("/enquire?tour=TOUR-01&topic=trip", 307);
  assert.equal(enquiry.response.headers.get("location"), "/plan?interest=TOUR-01");
  const general = await page("/enquire", 307);
  assert.equal(general.response.headers.get("location"), "/plan");
  const apply = await page("/apply?interest=Legacy%20trip", 307);
  const target = new URL(apply.response.headers.get("location"), base);
  assert.equal(target.pathname, "/plan");
  assert.equal(target.searchParams.get("interest"), "Legacy trip");
});
test("homepage uses Trips navigation and the current package, while Plan My Trip still serves", async () => {
  const { html } = await page("/");
  assert.match(html, /id="gpt-nav-trips"[^>]*href="\/campaigns"/);
  for (const slug of weekSlugs) assert.ok(html.includes(`/campaigns/${slug}`));
  const plan = await page("/plan"); assert.match(plan.html, /data-gpt-plan="true"/);
});
test("logo, all generated assets and optimized cover responses are served locally", async () => {
  for (const asset of ["/brand/gpt_logo_h_color.png", "/brand/gpt_mark_white.png", "/images/gpt_campaign_singapore_hero.webp", "/images/gpt_package_02_vietnam_cover.webp", "/images/gpt_package_03_cabo_cover.webp", "/images/gpt_package_01_malaysia_support.webp", "/images/gpt_package_02_cambodia_support.webp", "/images/gpt_package_03_cancun_support.webp", "/images/gpt_campaign_thailand_journey.jpg", "/images/gpt_campaign_singapore_journey.jpg"]) {
    const response = await fetch(new URL(asset, base), { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, asset); assert.match(response.headers.get("content-type"), /^image\//);
    assert.ok((await response.arrayBuffer()).byteLength > 1000, asset);
  }
  const optimized = await fetch(new URL("/_next/image?url=%2Fimages%2Fgpt_package_02_vietnam_cover.webp&w=640&q=78", base), { signal: AbortSignal.timeout(15000) });
  assert.equal(optimized.status, 200); assert.match(optimized.headers.get("content-type"), /^image\//);
});
