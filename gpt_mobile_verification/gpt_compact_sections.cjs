const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const [width, height] of [[360, 640], [372, 662], [390, 844], [430, 932], [1440, 900]]) {
      const phone = width < 500;
      const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
      try {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('http://127.0.0.1:3181', { waitUntil: 'domcontentloaded' });
        const process = page.locator('#how-it-works');
        const standard = page.locator('#top-nomad-standard');
        const capture = async (section, name) => {
          await section.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
          await page.waitForTimeout(500);
          await page.screenshot({ path: path.join(__dirname, `gpt_composition_${width}_${name}.png`) });
        };
        if (phone) {
          const steps = process.getByRole('group', { name: 'How it works steps' }).getByRole('button');
          for (const index of [0, 2, 1, 0]) {
            await steps.nth(index).tap();
            assert.equal(await steps.nth(index).getAttribute('aria-pressed'), 'true');
            assert.equal(await process.locator('.gpt-process-panel[data-phone-active="true"]').count(), 1);
            const photo = process.locator('.gpt-process-panel[data-phone-active="true"] img.gpt-process-image-semantic');
            await photo.evaluate(img => img.decode());
          }
          const standards = standard.getByRole('group', { name: 'Our standards' }).getByRole('button');
          for (const index of [1, 2, 0]) {
            await standards.nth(index).tap();
            assert.equal(await standards.nth(index).getAttribute('aria-pressed'), 'true');
            assert.equal(await standard.locator('[data-standard-promise][data-phone-active="true"]').count(), 1);
          }
          const recognition = standard.locator('details');
          await recognition.locator('summary').tap();
          assert.equal(await recognition.locator('li:visible').count(), 3);
          await page.waitForTimeout(400);
          const lastPartner = recognition.locator('li').last();
          await lastPartner.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await page.waitForTimeout(400);
          const partner = await lastPartner.boundingBox();
          assert(partner.y >= 0 && partner.y + partner.height <= height, 'Last partner can be scrolled fully into view');
          assert.equal(await standard.evaluate(el => getComputedStyle(el).opacity), '1');
          assert.equal(await standard.getAttribute('data-hold-start'), null);
          assert.equal(await page.locator('[data-section-handoff="standard-to-faq"]').evaluate(el => getComputedStyle(el).visibility), 'hidden');
          await recognition.locator('summary').tap();
          assert.equal(await recognition.locator('li:visible').count(), 0);
          const processHeight = await process.evaluate(el => el.offsetHeight);
          const standardHeight = await standard.locator('[data-chapter-content]').evaluate(el => el.offsetHeight);
          assert(processHeight >= height - 2 && processHeight <= height + 20 && standardHeight < height, `${processHeight}px Process, ${standardHeight}px Trust`);
          assert(await standard.evaluate(el => el.offsetHeight >= innerHeight - 2));
          const activePanel = process.locator('.gpt-process-panel[data-phone-active="true"]');
          const photo = await activePanel.locator('.gpt-process-image').boundingBox();
          assert.equal(await activePanel.evaluate(el => getComputedStyle(el).opacity), '1');
          assert.equal(await activePanel.evaluate(el => getComputedStyle(el).visibility), 'visible');
          const caption = await activePanel.locator('.gpt-process-panel-copy').boundingBox();
          assert(Math.abs(photo.y + photo.height - caption.y) < 3, 'Photo and caption form one panel');
          const welcome = await standard.locator('[data-standard-photo]').boundingBox();
          const title = await standard.locator('[data-standard-heading]').boundingBox();
          assert(title.y >= welcome.y && title.y + title.height <= welcome.y + welcome.height + 2, 'Trust title sits inside the photograph');
          console.log(`${width}×${height}: Process ${processHeight}px, Trust content ${standardHeight}px`);
        } else {
          assert.equal(await process.getByRole('group', { name: 'How it works steps' }).count(), 0);
          assert.equal(await standard.locator('[data-standard-promise]').count(), 3);
        }
        await capture(process, 'process');
        await capture(standard, 'trust');
        if (phone) {
          await page.locator('#faq').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * .45, behavior: 'instant' }));
          await page.waitForTimeout(1000);
          assert.equal(await standard.evaluate(el => getComputedStyle(el).opacity), '1');
          assert.equal(await page.locator('[data-section-handoff="standard-to-faq"]').evaluate(el => getComputedStyle(el).visibility), 'hidden');
          await page.screenshot({ path: path.join(__dirname, `gpt_composition_${width}_trust_faq_boundary.png`) });
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (phone) {
          await page.evaluate(() => scrollTo({ left: 250, top: scrollY, behavior: 'instant' }));
          assert.equal(await page.evaluate(() => scrollX), 0);
        }
        assert.deepEqual(errors, []);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
