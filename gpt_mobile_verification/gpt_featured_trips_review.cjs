const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const width of [390, 768, 1024, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('http://127.0.0.1:3181/campaigns', { waitUntil: 'domcontentloaded' });
        const featured = page.getByRole('region', { name: 'Featured trips' });
        const next = featured.getByRole('button', { name: 'Next featured trip' });
        for (const slug of ['egypt', 'morocco', 'zanzibar']) {
          await next.click();
          assert.equal(await featured.getByRole('link', { name: 'View trip' }).getAttribute('href'), `/campaigns/${slug}`);
          assert.equal(await featured.getByRole('link', { name: 'Explore gallery' }).getAttribute('href'), `/campaigns/${slug}/gallery`);
        }
        await featured.getByRole('button', { name: 'Previous featured trip' }).click();
        assert.match(await featured.getByRole('heading').innerText(), /Morocco/);
        await page.getByRole('link', { name: 'China travel services' }).click();
        const china = page.locator('#gpt-china-catalogue');
        assert.equal(await china.getByRole('link', { name: 'Explore China services' }).getAttribute('href'), '/campaigns/china');
        assert.equal(await china.getByRole('link', { name: 'Explore gallery' }).getAttribute('href'), '/campaigns/china/gallery');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        assert.deepEqual(errors, []);
        if (width === 390 || width === 1440) await page.screenshot({ path: path.join(__dirname, `gpt_trips_china_${width}.png`) });
        console.log(`${width}px: three featured trips, wraparound and China grouping passed`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
