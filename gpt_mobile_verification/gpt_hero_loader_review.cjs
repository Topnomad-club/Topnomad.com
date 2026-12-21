const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const { join } = require("node:path");

const base = "http://127.0.0.1:3187";
const loaderSelector = ".gpt-preloader";

async function settled(page) {
  await page.waitForFunction(() => document.querySelector(".gpt-hero")?.dataset.introState === "ready");
  assert.equal(await page.locator(loaderSelector).isVisible(), false);
  const lines = page.locator(".gpt-hero-line-inner");
  assert.deepEqual(await lines.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).opacity)), ["1", "1"]);
  const masks = page.locator(".gpt-line-revealer");
  assert.ok(await masks.evaluateAll(nodes => nodes.every(node => new DOMMatrix(getComputedStyle(node).transform).a === 0)));
}

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    for (const width of process.argv.includes("--fallback-only") ? [] : [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, isMobile: width === 390, hasTouch: width === 390 });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        page.on("console", message => {
          if (message.type() === "error" && /hydration|hydrated|server rendered HTML/.test(message.text())) errors.push(message.text());
        });
        let resumeScripts;
        let scriptsReady;
        await page.route("**/_next/static/**/*.js", async route => {
          await scriptsReady;
          await route.continue();
        });
        const holdScripts = () => { scriptsReady = new Promise(resolve => { resumeScripts = resolve; }); };
        for (const load of ["fresh", "refresh"]) {
          holdScripts();
          if (load === "fresh") await page.goto(base, { waitUntil: "commit" });
          else await page.reload({ waitUntil: "commit" });
          try {
            await page.locator(loaderSelector).waitFor({ state: "visible", timeout: 2000 });
            assert.equal(await page.locator(".gpt-hero").getAttribute("data-intro-state"), null);
            assert.ok(await page.locator(".gpt-loader-mark").first().evaluate(node => getComputedStyle(node).opacity === "1"));
            await page.waitForFunction(() => Number(getComputedStyle(document.querySelector(".gpt-loader-mark:nth-child(2)")).opacity) > .1);
            await page.screenshot({ path: join(__dirname, `gpt_hero_loader_${load}_${width}.png`) });
          } finally {
            resumeScripts();
          }
          await settled(page);
        }
        await page.screenshot({ path: join(__dirname, `gpt_hero_loader_settled_${width}.png`) });

        if (width === 390) {
          await page.locator("#gpt_plan_hero_cta").click();
          await page.waitForURL("**/plan");
          await page.getByRole("link", { name: "Exit to home" }).click();
          await page.waitForURL(base + "/");
          await settled(page);
          await page.waitForFunction(() => document.activeElement?.id === "gpt_plan_hero_cta");

          await page.locator("#faq").evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top));
          const before = await page.evaluate(() => scrollY);
          assert.ok(before > 1000);
          holdScripts();
          await page.reload({ waitUntil: "commit" });
          try {
            await page.locator(".gpt-hero").waitFor({ state: "attached" });
            assert.equal(await page.locator(loaderSelector).isVisible(), false);
            assert.equal(await page.locator("#gpt-home-intro").getAttribute("data-gpt-home-intro"), null);
          } finally {
            resumeScripts();
          }
          await page.waitForFunction(() => document.documentElement.dataset.scrollRestored === "true");
          assert.ok(Math.abs(await page.evaluate(() => scrollY) - before) < 10);
          await settled(page);
        }
        assert.deepEqual(errors, []);
        console.log(`${width}px: first-paint loader before hydration, top refresh, settled copy${width === 390 ? ", client return and deep reload" : ""}`);
      } finally { await context.close(); }
    }

    for (const mode of ["slow hero image", "failed hero image", "blocked hydration", "reduced motion", "no JavaScript"]) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
        reducedMotion: mode === "reduced motion" ? "reduce" : "no-preference",
        javaScriptEnabled: mode !== "no JavaScript",
      });
      try {
        const page = await context.newPage();
        if (mode === "blocked hydration") await page.route("**/_next/static/**/*.js", route => route.abort());
        if (mode.endsWith("hero image")) {
          await page.route("**/_next/image?*", async route => {
            if (!new URL(route.request().url()).searchParams.get("url")?.includes("gpt_hero_environment")) return route.continue();
            if (mode === "slow hero image") await new Promise(resolve => setTimeout(resolve, 3100));
            await route.abort();
          });
        }
        await page.goto(base, { waitUntil: "commit" });
        await page.locator(".gpt-hero").waitFor({ state: "attached" });
        if (mode === "reduced motion" || mode === "no JavaScript") {
          assert.equal(await page.locator(loaderSelector).isVisible(), false);
        } else if (mode === "blocked hydration") {
          await page.locator(loaderSelector).waitFor({ state: "visible" });
          await page.locator(loaderSelector).waitFor({ state: "hidden", timeout: 3300 });
        } else {
          await page.locator(loaderSelector).waitFor({ state: "visible" });
          await page.waitForFunction(() => document.querySelector(".gpt-hero").dataset.introState === "ready", null, { timeout: 3000 });
          assert.equal(await page.locator(loaderSelector).isVisible(), false);
        }
        await page.locator(".gpt-hero-line-inner").first().waitFor({ state: "visible" });
        console.log(`390px: ${mode} leaves a readable hero`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
