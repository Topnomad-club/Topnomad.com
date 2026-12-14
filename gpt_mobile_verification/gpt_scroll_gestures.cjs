const { chromium } = require("../../projects/topnomad/verify/node_modules/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const results = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:3187", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector(".gpt-hero")?.dataset.introState === "ready");
    await page.waitForTimeout(1400);
    const cdp = await context.newCDPSession(page);
    for (const selector of ["#africa", "#campaign-spotlights", ".gpt-jt-track", ".gpt-hr", ".gpt-process", "#top-nomad-standard", "#faq", "#blog", "#where-next"]) {
      await page.locator(selector).first().evaluate(node => scrollTo({ top: node.getBoundingClientRect().top + scrollY + 120, behavior: "instant" }));
      await page.waitForTimeout(550);
      for (const direction of [-1, 1]) {
        await page.evaluate(() => {
          window.gptScrollSamples = [scrollY];
          window.gptCaptureScroll = () => window.gptScrollSamples.push(scrollY);
          addEventListener("scroll", window.gptCaptureScroll);
        });
        const from = direction < 0 ? 650 : 180;
        const to = direction < 0 ? 180 : 650;
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: from }] });
        const steps = direction < 0 ? 20 : 6;
        for (let step = 1; step <= steps; step++) {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y: from + (to - from) * step / steps }] });
          await page.waitForTimeout(direction < 0 ? 32 : 12);
        }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await page.waitForTimeout(650);
        const positions = await page.evaluate(() => {
          removeEventListener("scroll", window.gptCaptureScroll);
          return window.gptScrollSamples;
        });
        assert.ok(positions.length > 1, selector + " did not scroll");
        const reversals = positions.slice(1).map((position, index) => direction < 0 ? positions[index] - position : position - positions[index]);
        const maximumReversal = Math.max(0, ...reversals);
        results.push({ selector, direction, events: positions.length, distance: positions.at(-1) - positions[0], maximumReversal });
        assert.ok(maximumReversal <= 3, selector + " bounced against the touch direction");
      }
    }
    assert.deepEqual(errors, []);
    await page.screenshot({ path: path.join(__dirname, "gpt_scroll_gesture_exit.png") });
    console.log("18 slow-forward / forceful-reverse touch gestures passed across nine sections.");
    await cdp.detach();
    await context.close();
  } finally {
    fs.writeFileSync(path.join(__dirname, "gpt_scroll_gestures.json"), JSON.stringify(results, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
