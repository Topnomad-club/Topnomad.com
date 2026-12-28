const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cases = [
  ['zanzibar', ['Tanzania']], ['egypt', ['Egypt']], ['morocco', ['Morocco']],
  ['thailand-malaysia-singapore', ['Thailand', 'Malaysia', 'Singapore']],
  ['thailand-cambodia-vietnam', ['Thailand', 'Cambodia', 'Vietnam']],
  ['cancun-cabo', ['Mexico']],
  ['valentines-dubai-qatar', ['United Arab Emirates', 'Qatar']],
  ['valentines-singapore', ['Singapore']],
  ['wyd-seoul-2027', ['South Korea']],
  ['seoul-thailand-retreat', ['South Korea', 'Thailand']],
  ['seoul-qatar-retreat', ['South Korea', 'Qatar']],
  ['seoul-thailand-qatar-retreat', ['South Korea', 'Thailand', 'Qatar']],
];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const [slug, destinations] of cases) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', route => !['GET', 'HEAD'].includes(route.request().method()) || /posthog\.com/.test(route.request().url()) ? route.abort() : route.continue());
      const settled = () => page.waitForFunction(() => document.querySelector('main form')?.getAttribute('aria-busy') === 'false');
      try {
        await page.goto(`http://127.0.0.1:3187/campaigns/${slug}`);
        await page.locator(`#gpt-sales-request-offer-${slug}`).click();
        await page.getByRole('button', { name: 'Continue with this', exact: true }).click();
        await page.locator('#gpt_plan_departure').waitFor(); await settled();
        assert.equal(await page.locator('#gpt_plan_campaign').count(), 0, 'Selected campaign should be shown as context, not re-asked');
        const summary = page.getByRole('complementary', { name: 'Your request so far' });
        assert.equal((await summary.locator('dd').first().innerText()).trim(), destinations.join(', '));
        const departure = page.locator('#gpt_plan_departure');
        await departure.scrollIntoViewIfNeeded();
        const departureY = await page.evaluate(() => scrollY);
        await departure.selectOption('Nigeria'); await page.waitForTimeout(550);
        assert.ok(Math.abs(await page.evaluate(() => scrollY) - departureY) <= 2, 'Answering departure jumped down the form');
        await page.locator('#gpt_plan_travellers').fill('2');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.locator('#gpt_plan_budget').waitFor(); await settled();
        assert.equal(await page.locator('#gpt_plan_destination').count(), 0, 'Selected package must not ask where to go again');
        assert.equal((await summary.locator('dd').first().innerText()).trim(), destinations.join(', '));
        await page.locator('#gpt_plan_travellerType').selectOption({ index: 1 });
        await page.locator('#gpt_plan_tripPurpose').selectOption({ index: 1 });
        const budget = page.locator('#gpt_plan_budget');
        await budget.scrollIntoViewIfNeeded();
        const budgetY = await page.evaluate(() => scrollY);
        await budget.selectOption('$2k-$5k'); await page.waitForTimeout(550);
        assert.ok(Math.abs(await page.evaluate(() => scrollY) - budgetY) <= 2, 'Answering budget jumped down the form');
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.locator('#gpt_plan_name').fill('Test Traveller');
        await page.locator('#gpt_plan_email').fill('traveller@example.test');
        await page.locator('#gpt_plan_consent').check();
        await page.getByRole('button', { name: 'Continue', exact: true }).click();
        await page.getByRole('heading', { name: 'Review your request.', exact: true }).waitFor(); await settled();
        const row = page.locator('main form dt').filter({ hasText: /^Destination$/ }).locator('..').locator('dd');
        assert.equal((await row.innerText()).trim(), destinations.join(', '));
        assert.deepEqual(errors, []);
        report.push({ slug, destinations, noRepeatedDestination: true, noRepeatedCampaign: true, departureScrollDelta: 0, budgetScrollDelta: 0, review: 'correct', errors });
        console.log(JSON.stringify(report.at(-1)));
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_campaign_form_fix_report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
