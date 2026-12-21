const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const report = [];
  try {
    for (const width of process.argv.includes("--short") ? [375] : [360, 390, 430, 1440]) {
      const initialHeight = process.argv.includes("--short") ? 667 : width < 500 ? 844 : 900;
      const context = await browser.newContext({ viewport: { width, height: initialHeight }, isMobile: width < 500, hasTouch: width < 500 });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto("http://127.0.0.1:3187", { waitUntil: "domcontentloaded" });
        await page.waitForFunction(() => document.querySelector(".gpt-hero")?.dataset.introState === "ready");
        await page.waitForFunction(() => document.querySelector(".gpt-jt-root")?.dataset.motion === "on");
        await page.waitForTimeout(1600);
        await page.evaluate(() => {
          window.gptScrollProbe = { rebuilds: 0 };
          new MutationObserver(records => {
            for (const record of records) {
              if (record.attributeName === "data-mobile-story") window.gptScrollProbe.rebuilds++;
            }
          }).observe(document.querySelector(".gpt-jt-root"), { attributes: true });
        });
        const samples = [];
        for (const selector of [".gpt-jt-track", ".gpt-hr", ".gpt-process", "#top-nomad-standard", "#faq", "#blog", "#where-next"]) {
          if (!await page.locator(selector).count()) continue;
          await page.locator(selector).first().evaluate(node => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY + 160, behavior: "instant" }));
          await page.waitForTimeout(400);
          const before = await page.evaluate(() => ({ y: scrollY, h: document.documentElement.scrollHeight }));
          // Same-width window-height changes model the resize events sent as
          // phone browser chrome opens and closes. They are not a physical device.
          if (width < 500) {
            for (const height of [initialHeight - 78, initialHeight, initialHeight - 78, initialHeight]) {
              await page.setViewportSize({ width, height });
              await page.waitForTimeout(380);
            }
          }
          const after = await page.evaluate(() => ({ y: scrollY, h: document.documentElement.scrollHeight }));
          samples.push({ selector, before, after, jump: after.y - before.y });
        }
        const rebuilds = await page.evaluate(() => window.gptScrollProbe.rebuilds);
        if (process.argv.includes("--assert") && width === 390) {
          const cdp = await context.newCDPSession(page);
          await page.evaluate(() => scrollTo({ top: 1000, behavior: "instant" }));
          for (const direction of [-1, 1]) {
            const before = await page.evaluate(() => scrollY);
            const from = direction < 0 ? 650 : 180;
            const to = direction < 0 ? 180 : 650;
            await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: from }] });
            for (let step = 1; step <= 12; step++) {
              await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y: from + (to - from) * step / 12 }] });
              await page.waitForTimeout(24);
            }
            await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
            await page.waitForTimeout(250);
            const after = await page.evaluate(() => scrollY);
            assert.ok(direction < 0 ? after > before : after < before, "touch gesture did not scroll in the requested direction");
          }
          // Cross breakpoints and restore phone measurements in both directions.
          for (const viewport of [{ width: 844, height: 390 }, { width: 820, height: 1180 }, { width: 1440, height: 900 }, { width: 390, height: 844 }]) {
            await page.setViewportSize(viewport);
            await page.waitForTimeout(900);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          }
          await cdp.detach();
        }
        await page.screenshot({ path: path.join(__dirname, `gpt_scroll_stability_${width}.png`) });
        report.push({ width, rebuilds, samples, errors });
        console.log(JSON.stringify(report.at(-1)));
        if (process.argv.includes("--assert")) {
          assert.equal(rebuilds, 0, "height-only chrome resize rebuilt the journey");
          assert.ok(samples.every(sample => Math.abs(sample.jump) < 3), "scroll position jumped after height-only resize");
          assert.deepEqual(errors, []);
        }
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, process.argv.includes("--short") ? "gpt_scroll_short_phone.json" : process.argv.includes("--assert") ? "gpt_scroll_after.json" : "gpt_scroll_before.json"), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
