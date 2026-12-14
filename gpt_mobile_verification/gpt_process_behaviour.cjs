const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const results = [];
  try {
    for (const reduced of [false, true]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      try {
        await page.goto('http://127.0.0.1:3187');
        await page.waitForFunction(() => document.querySelector('#how-it-works')?.hasAttribute('data-phone-steps'));
        await page.locator('#how-it-works').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
        const root = page.locator('#how-it-works');
        const start = await root.getAttribute('data-active-step');
        if (!reduced) {
          await page.waitForFunction(before => document.querySelector('#how-it-works').dataset.activeStep !== before, start, { timeout: 3600 });
        } else {
          await page.waitForTimeout(3400);
          assert.equal(await root.getAttribute('data-active-step'), start);
        }
        const picker = page.getByRole('group', { name: 'How it works steps' });
        await picker.getByRole('button', { name: 'The plan' }).click();
        await picker.getByRole('button', { name: 'Your trip', exact: true }).focus();
        await page.keyboard.press('Enter');
        assert.equal(await root.getAttribute('data-active-step'), '03');
        assert.ok(await page.locator('#gpt-process-step-3').evaluate(el => getComputedStyle(el).transitionDuration.split(',').every(value => parseFloat(value) <= .00001)), 'Keyboard selection must be immediate, including the global reduced-motion 0.01ms override');
        const before = await page.locator('#top-nomad-standard').evaluate(el => ({ y: el.getBoundingClientRect().top + scrollY, height: el.offsetHeight }));
        await page.getByRole('group', { name: 'Our standards' }).getByRole('button', { name: 'Responsive', exact: true }).click();
        const after = await page.locator('#top-nomad-standard').evaluate(el => ({ y: el.getBoundingClientRect().top + scrollY, height: el.offsetHeight }));
        assert.deepEqual(before, after);
        for (const viewport of [{ width: 844, height: 390 }, { width: 1440, height: 900 }, { width: 390, height: 844 }]) {
          await page.setViewportSize(viewport); await page.waitForTimeout(800);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          assert.equal(await page.evaluate(() => Boolean(document.documentElement.style.getPropertyValue('--gpt-mobile-vh'))), viewport.width <= 780);
        }
        assert.deepEqual(errors, []);
        results.push({ reduced, autoplay: reduced ? 'disabled' : 'advanced within 3.6s', keyboard: 'instant', standardPickerGeometry: 'stable', orientationAndDesktop: 'passed', errors });
        console.log(JSON.stringify(results.at(-1)));
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_process_behaviour.json'), JSON.stringify(results, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
