const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const width of [360, 390, 430, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'reduce', extraHTTPHeaders: { 'x-gpt-test-country': 'NG' } });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', route => ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
      try {
        await page.goto('http://127.0.0.1:3187/campaigns');
        await page.evaluate(() => document.fonts.ready);
        const cards = page.locator('[data-trip-card]');
        assert.equal(await cards.count(), 6);
        const measurements = await cards.evaluateAll(elements => elements.map(card => {
          const offer = card.querySelector('[class*="packageOffer"]');
          const inclusions = card.querySelector('[class*="packageInclusions"]');
          const lead = card.querySelector('[class*="packagePriceLead"]');
          const price = card.querySelector('[class*="cardPrice"]');
          return { slug: card.dataset.tripCard, copy: inclusions.textContent, lead: lead.textContent, price: price.textContent,
            font: parseFloat(getComputedStyle(inclusions).fontSize), overflow: offer.scrollWidth > offer.clientWidth,
            ordered: inclusions.getBoundingClientRect().bottom <= lead.getBoundingClientRect().top + 1 && lead.getBoundingClientRect().bottom <= price.getBoundingClientRect().top + 1 };
        }));
        measurements.forEach(card => {
          assert.equal(card.copy, 'Flights, stays, tours & transfers');
          assert.equal(card.lead, 'All for');
          assert.ok(card.font >= 14);
          assert.equal(card.overflow, false, card.slug);
          assert.equal(card.ordered, true, card.slug);
          assert.match(card.price, /₦[\d,]+per person/);
        });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.doesNotMatch(await page.locator('body').innerText(), /—/);
        const clip = await cards.evaluateAll((elements, count) => {
          const boxes = elements.slice(0, count).map(el => el.getBoundingClientRect());
          const left = Math.min(...boxes.map(b => b.left));
          const top = Math.min(...boxes.map(b => b.top));
          return { x: left + scrollX, y: top + scrollY, width: Math.max(...boxes.map(b => b.right)) - left, height: Math.max(...boxes.map(b => b.bottom)) - top };
        }, width < 500 ? 2 : 3);
        if (width === 390 || width === 1440) await page.screenshot({ path: path.join(__dirname, `gpt_package_value_${width}.png`), fullPage: true, clip });
        if (width === 390 || width === 1440) {
          await page.goto('http://127.0.0.1:3187/campaigns/zanzibar');
          assert.equal(await page.locator('[aria-label="Included travel coordination"] li').count(), 5);
          assert.ok((await page.locator('[aria-label="Included travel coordination"]').innerText()).includes('Transfers'));
          assert.doesNotMatch(await page.locator('body').innerText(), /—/);
        }
        assert.deepEqual(errors, []);
        report.push({ width, packages: measurements, noPageOverflow: true, noEmDashes: true, errors });
        console.log(JSON.stringify({ width, packages: measurements.length, status: 'passed', errors }));
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_package_value_report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
