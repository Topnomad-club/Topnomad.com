const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const width of [360, 390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 820 }, isMobile: width < 500, hasTouch: width < 500 });
      await context.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue());
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        await page.goto('http://127.0.0.1:3181/plan', { waitUntil: 'domcontentloaded' });
        await page.getByText('Plan a complete trip', { exact: true }).click();
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        const field = id => page.locator(`#gpt_plan_${id}`);
        const countries = field('destination');
        assert.equal(await countries.evaluate(el => el.tagName), 'SELECT');
        for (const country of ['China', 'Japan', 'Ghana', 'Mexico', 'Singapore']) await countries.selectOption(country);
        assert(await countries.isEnabled());
        await page.getByRole('button', { name: 'Remove Japan' }).click();
        assert(await countries.isEnabled());
        await field('departure').fill('Lagos');
        await field('timing').fill('Not decided yet');
        await field('flexibility').selectOption('Flexible');
        await field('travellers').fill('2');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        const prior = page.getByRole('button', { name: 'Previous: Your trip' });
        await prior.waitFor();
        if (width < 500) assert.equal(await page.locator('[aria-label="Step 2 of 4: What you need"] [data-reached="true"]').count(), 2);
        await prior.click();
        await page.getByRole('button', { name: 'Remove China' }).waitFor();
        assert(await page.getByRole('button', { name: 'Remove Singapore' }).isVisible());
        assert.equal(await field('departure').inputValue(), 'Lagos');
        if (width < 500) assert.equal(await page.locator('[aria-label="Step 1 of 4: Your trip"] [data-reached="true"]').count(), 1);
        assert.equal(await page.getByRole('link', { name: 'Exit to home' }).getAttribute('href'), '/');
        assert.equal(new URL(page.url()).pathname, '/plan');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        if (width === 390) {
          const advance = () => page.getByRole('button', { name: 'Continue', exact: true }).click();
          await advance();
          for (const id of ['travellerType', 'tripPurpose', 'budget']) await field(id).selectOption({ index: 1 });
          await page.locator('#gpt_plan_support_first').check();
          await advance();
          await field('name').fill('Test Traveller');
          await field('email').fill('traveller@example.invalid');
          await field('consent').check();
          await advance();
          const contact = page.getByRole('button', { name: 'Previous: Contact' });
          await contact.waitFor();
          assert.equal(await page.locator('[aria-label="Step 4 of 4: Review"] [data-reached="true"]').count(), 4);
          await contact.click();
          await field('email').waitFor();
          assert.equal(await field('email').inputValue(), 'traveller@example.invalid');
        }
        await page.goto('http://127.0.0.1:3181/campaigns/china', { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'China.', exact: true }).waitFor();
        const image = page.locator('img[fetchpriority="high"]');
        assert(await image.evaluate(async el => { await el.decode(); return el.naturalWidth > 0; }));
        for (const amount of ['₦520,000', '₦3,900,000', '₦780,000', '₦2,600,000', '₦4,420,000']) {
          assert(await page.getByText(amount, { exact: true }).isVisible());
        }
        assert(await page.getByText(/additional 50%, subject to availability/).isVisible());
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        await page.getByRole('link', { name: 'Enquire about Canton Fair' }).click();
        await page.waitForURL('**/plan?**');
        await page.getByRole('button', { name: 'Remove China' }).waitFor();
        await page.getByRole('link', { name: 'Return to previous page' }).waitFor();
        assert.equal(await page.getByRole('link', { name: 'Return to previous page' }).getAttribute('href'), '/campaigns/china');
        console.log(`${width}px: native dropdown, more than three selections, previous step, progress and preserved answers passed`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
