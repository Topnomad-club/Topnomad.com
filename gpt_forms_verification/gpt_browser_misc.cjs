const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, isMobile: width === 390, hasTouch: width === 390, extraHTTPHeaders: { 'x-gpt-test-country': 'NG' } });
      const page = await context.newPage();
      const errors = [], posts = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', async route => {
        if (!['GET', 'HEAD'].includes(route.request().method())) { posts.push(route.request().url()); return route.abort(); }
        if (/wa\.me|api\.resend\.com/.test(route.request().url())) return route.abort();
        return route.continue();
      });
      try {
        await page.goto('http://127.0.0.1:3188/campaigns');
        const email = page.getByRole('textbox', { name: 'Your email address', exact: true });
        await email.fill('traveller@example.test');
        await page.getByRole('button', { name: 'Sign up for updates', exact: true }).click();
        await page.getByRole('alert').filter({ hasText: 'We could not confirm your signup' }).waitFor();
        assert.equal(await email.inputValue(), 'traveller@example.test');
        assert.equal(await page.getByRole('button', { name: 'Sign up for updates', exact: true }).isEnabled(), true);
        assert.equal(posts.length, 1);
        await page.locator('#gpt-trip-search').fill('Japan');
        await page.getByRole('heading', { name: 'No promo trip to Japan yet.' }).waitFor();
        assert.match(await page.locator('#gpt-trips-no-results-plan').getAttribute('href'), /dest=Japan/);
        await page.locator('#gpt-trip-search').fill('');
        await page.waitForFunction(() => !new URL(location.href).searchParams.has('q'));
        const prefix = width === 390 ? 'gpt-mobile-filter' : 'gpt-desktop-filter';
        if (width === 390) await page.getByRole('button', { name: /^Filters/ }).click();
        else await page.locator('summary').filter({ hasText: 'Country, region & budget' }).click();
        await page.locator(`#${prefix}-min`).fill('-1');
        const visibleError = page.locator(width === 390 ? 'dialog[open]' : 'details[open]').getByRole('alert');
        await visibleError.filter({ hasText: 'Enter a valid non-negative budget' }).waitFor();
        if (width === 390) assert.equal(await page.getByRole('button', { name: 'Done', exact: true }).isDisabled(), true);
        await page.locator(`#${prefix}-min`).fill('0');
        await page.waitForFunction(() => document.querySelector('details[open] [role="alert"], dialog[open] [role="alert"]') === null);
        if (width === 390) { await page.getByRole('button', { name: 'Done', exact: true }).click(); }
        else await page.locator('summary').filter({ hasText: 'Country, region & budget' }).click();
        assert.equal(errors.length, 0);
        report.push({ width, newsletterRetry: 'passed', searchCountryRecovery: 'passed', budgetValidation: 'passed', blockedPosts: posts.length, pageErrors: errors });
        console.log(JSON.stringify(report.at(-1)));
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_browser_misc_report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
