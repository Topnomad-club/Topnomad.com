const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const { join } = require("node:path");

const base = "http://127.0.0.1:3187";
const trips = [
  ["zanzibar", "A week in Zanzibar"],
  ["egypt", "A week in Egypt"],
  ["morocco", "A week in Morocco"],
];

async function screenshot(page, name, width) {
  await page.screenshot({ path: join(__dirname, `gpt_april_${name}_${width}.png`) });
}

async function assertWidth(page, width) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
}

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    for (const width of [360, 390, 430, 820, 1440]) {
      const context = await browser.newContext({
        viewport: { width, height: width >= 820 ? 900 : 844 },
        isMobile: width < 500,
        hasTouch: width < 500,
        reducedMotion: width === 390 || width === 1440 ? "no-preference" : "reduce",
        extraHTTPHeaders: { "x-gpt-test-country": "NG" },
      });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(`${base}/campaigns`, { waitUntil: "domcontentloaded" });
        const featured = page.getByRole("region", { name: "Featured trips" });
        await featured.scrollIntoViewIfNeeded();
        const heading = featured.getByRole("heading");
        assert.equal(await heading.innerText(), trips[0][1]);
        const pause = featured.getByRole("button", { name: "Pause featured trips" });
        if (width === 390) {
          await pause.waitFor();
          const start = Date.now();
          await featured.getByRole("heading", { name: trips[1][1], exact: true }).waitFor({ timeout: 4500 });
          assert.ok(Date.now() - start >= 2300, "automatic advance happens on the three-second timer");
          await pause.tap();
          await page.waitForTimeout(3250);
          assert.equal(await heading.innerText(), trips[1][1]);
          await featured.getByRole("button", { name: "Play featured trips" }).tap();
          await featured.getByRole("heading", { name: trips[2][1], exact: true }).waitFor({ timeout: 4500 });
          await pause.tap();
          const next = featured.getByRole("button", { name: "Next featured trip" });
          await next.tap();
          assert.equal(await featured.locator("[data-featured-animated]").count(), 1);
          const fade = await featured.locator('[data-featured-slide="current"]').evaluate(slide => getComputedStyle(slide).transitionDuration);
          assert.equal(fade, "0.24s");
          await next.press("Enter");
          assert.equal(await featured.locator("[data-featured-animated]").count(), 0);
          assert.equal(await heading.innerText(), trips[1][1]);
          await featured.locator('[data-featured-slide="current"] img').evaluate(image => image.decode());
          await screenshot(page, "featured", width);
        } else {
          if (width !== 1440) assert.equal(await pause.count(), 0);
          for (const [slug] of [...trips.slice(1), trips[0]]) {
            await featured.getByRole("button", { name: "Next featured trip" }).click();
            assert.equal(await featured.getByRole("link", { name: "View trip" }).getAttribute("href"), `/campaigns/${slug}`);
          }
        }
        const cards = page.locator("[data-trip-card]");
        assert.equal(await cards.count(), 6);
        assert.deepEqual(await cards.evaluateAll(rows => rows.slice(0, 3).map(row => row.dataset.tripCard)), trips.map(([slug]) => slug));
        await assertWidth(page, width);

        for (const [slug, title] of trips) {
          await page.goto(`${base}/campaigns/${slug}`, { waitUntil: "domcontentloaded" });
          assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), title);
          assert.match(await page.locator("[data-gpt-currency=NGN]").first().innerText(), /₦3,000,000/);
          assert.equal(await page.getByText("per person sharing", { exact: true }).count(), 1);
          assert.equal(await page.getByText("Prefer one destination?").count(), 0);
          const book = page.getByRole("link", { name: "Discuss the trip" }).first();
          assert.equal(new URL(await book.getAttribute("href"), base).searchParams.get("campaign"), slug);
          await assertWidth(page, width);
          if (width === 390 || width === 1440) {
            await page.locator("[data-campaign-hero-image]").evaluate(image => image.decode());
            await page.evaluate(() => document.fonts.ready);
            if (width === 390 || width === 1440) {
              await page.locator("[data-motion-ready]").waitFor({ state: "attached" });
              await page.waitForTimeout(1200);
            }
            await screenshot(page, slug, width);
          }
        }
        if (width === 390) {
          await page.getByRole("link", { name: "Discuss the trip" }).first().click();
          await page.waitForURL("**/plan?**");
          await page.getByText(/Full journey; A week in Morocco/).waitFor();
          await page.goto(`${base}/campaigns#gpt-china-catalogue`, { waitUntil: "domcontentloaded" });
          const china = page.getByRole("region", { name: "China travel services" });
          await china.scrollIntoViewIfNeeded();
          assert.equal(await china.getByRole("heading").getAttribute("data-campaign-display"), null);
          await china.getByRole("link", { name: "Explore China services" }).tap();
          await page.waitForURL("**/campaigns/china");
          await page.getByRole("heading", { name: "China.", exact: true }).waitFor();
          await page.getByRole("link", { name: "Explore services", exact: true }).tap();
          await page.getByRole("link", { name: /Enquire about Canton Fair/ }).waitFor();
          await assertWidth(page, width);
        }
        if (width === 1440) {
          await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
          const spotlight = page.getByRole("region", { name: "Campaign Spotlights" });
          for (const [slug, title] of trips) {
            await spotlight.locator("summary").click();
            await spotlight.getByRole("button", { name: title, exact: true }).click();
            await spotlight.locator(`[data-slide="${slug}"][data-active="true"]`).waitFor();
            assert.equal(await spotlight.getByRole("link", { name: "View trip" }).getAttribute("href"), `/campaigns/${slug}`);
          }
        }
        assert.deepEqual(errors, []);
        console.log(`${width}px: all April offers, six catalogue cards, slider controls and no horizontal overflow`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
