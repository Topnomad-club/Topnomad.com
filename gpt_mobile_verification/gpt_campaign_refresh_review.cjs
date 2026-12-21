const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const path = require("node:path");

const base = process.env.GPT_TRIPS_VERIFY_URL ?? "http://127.0.0.1:3187";
const homepagePackages = ["thailand-malaysia-singapore", "thailand-cambodia-vietnam", "cancun-cabo-san-lucas"];
const screenshots = (page, name, width) => page.screenshot({ path: path.join(__dirname, `gpt_china_feature_${name}_${width}.png`) });

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    for (const width of [360, 390, 430, 820, 1440]) {
      const mobile = width < 500;
      const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
        const spotlight = page.getByRole("region", { name: "Campaign Spotlights" });
        assert.equal(await spotlight.locator('[data-slide="turkey"], [data-slide="gambia"]').count(), 0);
        const chooser = spotlight.locator("summary");
        for (const [index, name] of ["Thailand, Malaysia & Singapore", "Thailand, Cambodia & Vietnam", "Cancún & Cabo San Lucas"].entries()) {
          await chooser.click();
          await spotlight.getByRole("button", { name, exact: true }).click();
          const slide = spotlight.locator(`[data-slide="${homepagePackages[index]}"]`);
          assert.equal(await slide.getAttribute("data-active"), "true");
          assert.equal(await slide.getByRole("link", { name: "View trip" }).getAttribute("href"), `/campaigns/${homepagePackages[index]}`);
          assert.equal(await slide.getByRole("link", { name: "Explore gallery" }).getAttribute("href"), `/campaigns/${homepagePackages[index]}/gallery`);
        }

        await page.goto(`${base}/campaigns`, { waitUntil: "domcontentloaded" });
        const featured = page.getByRole("region", { name: "Featured trips" });
        assert.equal(await featured.getByText(/^\d+ \/ \d+$/).count(), 0);
        for (const slug of ["egypt", "morocco", "zanzibar"]) {
          await featured.getByRole("button", { name: "Next featured trip" }).click();
          assert.equal(await featured.getByRole("link", { name: "View trip" }).getAttribute("href"), `/campaigns/${slug}`);
        }
        assert.equal(await page.locator("[data-trip-card]").count(), 6);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (width === 390 || width === 1440) {
          await featured.scrollIntoViewIfNeeded();
          await featured.locator('[data-featured-slide="current"] img').evaluate(image => image.decode());
          await screenshots(page, "featured", width);
        }
        const specials = page.getByRole("region", { name: "China travel services" });
        await specials.scrollIntoViewIfNeeded();
        assert.match(await specials.innerText(), /Business · Leisure · Education/);
        assert.equal(await page.locator('a[href^="/campaigns/turkey"], a[href^="/campaigns/gambia"]').count(), 0);
        await specials.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
        if (width === 390 || width === 1440) {
          await specials.evaluate(section => {
            const nav = document.querySelector("main")?.previousElementSibling;
            const offset = nav?.getBoundingClientRect().height ?? 112;
            window.scrollBy(0, section.getBoundingClientRect().top - Math.min(offset, 112));
          });
          await screenshots(page, "catalogue", width);
        }
        const chinaLink = specials.getByRole("link", { name: "Explore China services" });
        await chinaLink.click();
        await page.waitForURL("**/campaigns/china");
        await page.getByRole("heading", { level: 1, name: "China." }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (width === 390 || width === 1440) {
          await page.locator("main img").last().evaluate(image => image.decode());
          await screenshots(page, "china", width);
        }
        await page.getByRole("link", { name: "Explore services", exact: true }).click();
        const services = page.getByRole("region", { name: "What takes you to China?" });
        assert.equal(await services.getByRole("link", { name: /Enquire about/ }).count(), 5);
        assert.equal(await services.locator("li").count(), 5);
        if (width === 390 || width === 1440) await screenshots(page, "china_services", width);
        await page.getByRole("link", { name: "Back to your trips" }).click();
        await page.waitForURL("**/campaigns");
        await page.waitForFunction(() => document.activeElement?.id === "gpt-trips-china-campaign");
        assert.deepEqual(errors, []);
        console.log(`${width}px: homepage packages, featured arrows, China feature, service links and source focus passed`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
