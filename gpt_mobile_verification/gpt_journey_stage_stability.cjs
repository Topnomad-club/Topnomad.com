const assert = require("node:assert/strict");
const { chromium, webkit } = require("../../projects/topnomad/verify/node_modules/playwright");

const origin = process.env.GPT_JOURNEY_VERIFY_URL ?? "http://127.0.0.1:3189";
const engine = process.argv.includes("--webkit") ? webkit : chromium;
const reportOnly = process.argv.includes("--baseline");
const samples = [
  [360, 640],
  [375, 667],
  [390, 844],
  [430, 932],
];

async function readFrame(page) {
  return page.evaluate(() => {
    const properties = ["transform", "opacity", "visibility"];
    const nodes = document.querySelectorAll(".gpt-jt-root :is(.gpt-band-media, .gpt-band-label-i, .gpt-band-copy .gpt-rise-i, .gpt-there-imgwrap, .gpt-tour-card)");
    return {
      y: scrollY,
      stageHeight: document.querySelector(".gpt-jt-stage").offsetHeight,
      stageTop: document.querySelector(".gpt-jt-stage").getBoundingClientRect().top,
      styles: Array.from(nodes, node => {
        const css = getComputedStyle(node);
        return properties.map(property => css[property]).join("|");
      }),
    };
  });
}

async function verifyPhone(browser, width, height, reducedMotion = "no-preference") {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion });
  try {
    await context.route("**/*", route => {
      const request = route.request();
      return request.url().startsWith(origin + "/") && request.method() === "GET" && !request.url().includes("/gpt_beacon")
        ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    const root = page.locator(".gpt-jt-root");
    await root.waitFor({ state: "attached" });

    if (reducedMotion === "reduce") {
      await page.locator(".gpt-acts h2").scrollIntoViewIfNeeded();
      assert.equal(await root.getAttribute("data-mobile-story"), null);
      for (const node of await page.locator(".gpt-acts .gpt-band-media, .gpt-tours .gpt-tour-card").all()) {
        assert.ok(await node.isVisible());
      }
      assert.deepEqual(errors, []);
      console.log({ width, height, reducedMotion, readable: true });
      return;
    }

    await page.waitForFunction(() => document.querySelector(".gpt-jt-root").dataset.mobileStory === "on");
    const samplesChanged = [];
    const rendered = new Map();
    for (const progress of [0.18, 0.26, 0.43, 0.65, 0.97, 0.43, 0.18]) {
      await page.evaluate(fraction => {
        const track = document.querySelector(".gpt-jt-track");
        const stage = document.querySelector(".gpt-jt-stage");
        scrollTo({ top: track.getBoundingClientRect().top + scrollY + (track.offsetHeight - stage.offsetHeight) * fraction, behavior: "instant" });
      }, progress);
      await page.waitForTimeout(400);
      const before = await readFrame(page);
      if (!reportOnly && rendered.has(progress)) {
        assert.deepEqual(before.styles, rendered.get(progress), "reverse scroll did not restore the same frame");
      }
      rendered.set(progress, before.styles);
      for (const nextHeight of [height + 72, height - 64, Math.round(height * 0.64), height]) {
        await page.setViewportSize({ width, height: nextHeight });
        await page.waitForTimeout(420);
        const after = await readFrame(page);
        if (JSON.stringify(before) !== JSON.stringify(after)) {
          samplesChanged.push({ progress, nextHeight, scrollJump: after.y - before.y, visualChanged: before.styles.some((style, index) => style !== after.styles[index]) });
        }
      }
    }
    if (!reportOnly && width === 390) {
      await page.setViewportSize({ width: 730, height: 430 });
      await page.waitForFunction(() => !document.querySelector(".gpt-jt-root").dataset.mobileStory);
      await page.setViewportSize({ width, height });
      await page.waitForFunction(() => document.querySelector(".gpt-jt-root").dataset.mobileStory === "on");
    }
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    if (!reportOnly) assert.deepEqual(samplesChanged, [], "changing browser height moved a settled Journey frame");
    console.log({ width, height, samplesChanged });
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await engine.launch(engine === chromium ? {
    executablePath: "/usr/bin/chromium-browser",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  } : {});
  try {
    await Promise.all(samples.map(([width, height]) => verifyPhone(browser, width, height)));
    await verifyPhone(browser, 390, 844, "reduce");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
