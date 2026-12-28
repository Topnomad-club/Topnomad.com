const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, isMobile: width === 390, hasTouch: width === 390, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', error => errors.push(error.message)); page.on('dialog', dialog => dialog.accept());
      await page.route('**/*', route => !['GET','HEAD'].includes(route.request().method()) || /posthog\.com/.test(route.request().url()) ? route.abort() : route.continue());
      try {
        for (const slug of ['morocco', 'valentines-dubai-qatar', 'canton-fair-2027', 'wyd-seoul-2027', 'seoul-thailand-qatar-retreat', 'china']) {
          await page.goto('http://127.0.0.1:3187/campaigns/' + slug);
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, slug);
          if (slug === 'china') {
            assert.doesNotMatch(await page.locator('main').innerText(), /Canton Fair|520,000/);
          } else {
            const flyer = page.locator('#gpt-campaign-flyer-heading').locator('..').locator('..').locator('img');
            assert.equal(await flyer.count(), 1);
            await page.screenshot({ path: path.join(__dirname, `gpt_${slug}_${width}.png`) });
            if (slug === 'canton-fair-2027' && width === 390) {
              await page.locator('#gpt-sales-request-offer-canton-fair-2027').click();
              await page.locator('#gpt_plan_nationality').waitFor();
              assert.equal(new URL(page.url()).searchParams.get('type'), 'visa');
              assert.equal((await page.getByRole('complementary', { name: 'Your request so far' }).locator('dd').first().innerText()).trim(), 'China');
            }
          }
          assert.deepEqual(errors, []);
          report.push({ width, slug, overflow: false, errors: [] });
        }
        await page.goto('http://127.0.0.1:3187/campaigns');
        assert.equal(await page.locator('[data-trip-card]').count(), 13);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        report.push({ width, catalogue: 13, overflow: false });
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_BROWSER_REPORT.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
  console.log('Mobile and desktop pack layouts, all campaign types, China separation and Canton visa handoff passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
