const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const [width, reduced] of [[320, false], [390, false], [430, true]]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', route => ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
      const cdp = await context.newCDPSession(page);
      try {
        await page.goto('http://127.0.0.1:3187');
        await page.waitForFunction(() => document.querySelector('#campaign-spotlights')?.dataset.enhanced === 'true');
        await page.evaluate(() => document.fonts.ready);
        if (!reduced) await page.waitForFunction(() => document.querySelector('.gpt-jt-root')?.dataset.motion === 'on');
        const root = page.locator('#campaign-spotlights');
        await root.evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: 'instant' }));
        await page.waitForTimeout(1200);
        const pause = root.getByRole('button', { name: 'Pause campaign slideshow', exact: true });
        if (await pause.count()) await pause.click();
        await page.waitForFunction(() => !document.querySelector('#campaign-spotlights').hasAttribute('data-swapping'));
        const slug = () => root.getAttribute('data-campaign');
        const original = await slug();
        const media = root.locator('[data-active="true"] [data-media-frame]');
        await media.scrollIntoViewIfNeeded();
        const box = await media.boundingBox();
        const y = Math.max(60, Math.min(760, box.y + box.height * .4));
        async function gesture(fromX, fromY, toX, toY) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fromX, y: fromY }] });
          for (let i = 1; i <= 12; i++) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: fromX + (toX-fromX)*i/12, y: fromY + (toY-fromY)*i/12 }] });
            await page.waitForTimeout(18);
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        }
        await gesture(width * .72, y, width * .2, y + 3);
        await page.waitForFunction(before => document.querySelector('#campaign-spotlights').dataset.campaign !== before, original);
        await page.waitForFunction(() => !document.querySelector('#campaign-spotlights').hasAttribute('data-swapping'));
        const next = await slug();
        await gesture(width * .2, y, width * .72, y + 3);
        await page.waitForFunction(before => document.querySelector('#campaign-spotlights').dataset.campaign === before, original);
        const nav = root.getByRole('group', { name: 'Campaign navigation' });
        const stageBounds = await root.locator('[data-portal-stage]').boundingBox();
        const navBounds = await nav.boundingBox();
        assert.ok(navBounds.y >= stageBounds.y + stageBounds.height - 1, 'Controls must sit below the card');
        const preview = root.locator('button[aria-label^="Next campaign:"]');
        const previewText = await preview.evaluate(el => el.innerText);
        assert.ok(!previewText.trim(), 'Narrow mobile preview must not squeeze a trip name');
        await page.getByText('Swipe to explore', { exact: true }).waitFor();
        if (width === 390) await root.screenshot({ path: path.join(__dirname, 'gpt_campaign_swipe_390.png') });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        await media.scrollIntoViewIfNeeded();
        const beforeScroll = await page.evaluate(() => scrollY);
        const fresh = await media.boundingBox();
        const verticalY = Math.max(350, Math.min(700, fresh.y + fresh.height * .65));
        await gesture(width / 2, verticalY, width / 2 + 3, verticalY - 180);
        await page.waitForTimeout(350);
        assert.ok(await page.evaluate(() => scrollY) > beforeScroll, 'Vertical touch must still scroll the page');
        assert.equal(await slug(), original, 'Vertical scrolling must not change the campaign');
        await preview.scrollIntoViewIfNeeded();
        await preview.tap();
        await page.waitForFunction(before => document.querySelector('#campaign-spotlights').dataset.campaign !== before, original);
        await page.waitForFunction(() => !document.querySelector('#campaign-spotlights').hasAttribute('data-swapping'));
        assert.equal(await slug(), next, 'Preview tap must advance once');
        const link = root.locator('[data-active="true"] a[id^="gpt-view-trip-"]');
        const href = await link.getAttribute('href');
        await link.tap();
        await page.waitForURL('**' + href);
        assert.deepEqual(errors, []);
        report.push({ width, reduced, forwardSwipe: 'passed', reverseSwipe: 'passed', verticalScroll: 'passed', unclutteredPreview: 'passed', controlsBelowCard: 'passed', previewTap: 'passed', tripLinkTap: 'passed', errors });
        console.log(JSON.stringify(report.at(-1)));
      } finally { await cdp.detach(); await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'gpt_campaign_swipe_report.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
