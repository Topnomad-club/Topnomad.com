const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const [width, height] of [[372, 662], [390, 844], [430, 932], [1440, 900]]) {
      const mobile = width < 500;
      const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
      try {
        const page = await context.newPage();
        const errors = [];
        page.setDefaultTimeout(12000);
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('http://127.0.0.1:3181', { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('.gpt-jt-root[data-motion="on"]');
        await page.waitForSelector('[data-hold-start]');
        const seek = async (selector, offset = 0, progress = 0) => {
          await page.locator(selector).evaluate((el, { offset, progress }) => {
            const stage = el.querySelector('.gpt-jt-stage');
            const top = scrollY + el.getBoundingClientRect().top + offset + (stage ? (el.offsetHeight - stage.offsetHeight) * progress : 0);
            scrollTo({ top, behavior: 'instant' });
          }, { offset, progress });
          await page.waitForTimeout(550);
        };
        const capture = async name => {
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          await page.screenshot({ path: path.join(__dirname, `gpt_final_sections_${width}_${name}.png`) });
        };
        if (mobile) {
          await seek('.gpt-jt-track', 0, .54);
          const copy = await page.locator('.gpt-tours-copy').boundingBox();
          const card = await page.locator('.gpt-tour-card[data-card="0"]').boundingBox();
          assert(card.y - (copy.y + copy.height) >= 16 && card.y - (copy.y + copy.height) < 40);
          assert(card.y + card.height <= height);
          await capture('tours');
          await seek('.gpt-jt-track', 0, .69);
          await capture('arc');
          await seek('.gpt-jt-track', 0, .83);
          assert.equal(await page.locator('.gpt-tours-transition-black').evaluate(el => getComputedStyle(el).opacity), '1');
          await capture('blackout');
          await seek('.gpt-jt-track', 0, .69);
          assert.equal(await page.locator('.gpt-tours-transition-black').evaluate(el => getComputedStyle(el).opacity), '0');
        }
        await seek('.gpt-process', mobile ? 0 : height * .55);
        await page.waitForTimeout(950);
        if (mobile) {
          const photo = page.locator('.gpt-process-image-semantic').first();
          await photo.evaluate(img => img.decode());
          const box = await photo.boundingBox();
          assert(box.y < height * .7 && box.y + box.height <= height, 'First process photo fits in the opening viewport');
          assert.equal(await photo.evaluate(el => getComputedStyle(el).opacity), '1');
        }
        await capture('process');
        await seek('#top-nomad-standard');
        await page.waitForTimeout(900);
        if (mobile) {
          const photo = await page.locator('[data-standard-photo]').boundingBox();
          const promise = await page.locator('[data-standard-promise]').first().boundingBox();
          const heading = await page.locator('[data-standard-heading]').boundingBox();
          assert(heading.y + heading.height < photo.y && photo.y + photo.height < promise.y && promise.y < height);
        }
        await capture('standard');
        assert.deepEqual(errors, []);
        console.log(`${width}×${height} passed`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
