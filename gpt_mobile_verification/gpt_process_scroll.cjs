const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const report = [];
  try {
    for (const width of [360, 390, 430]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await context.newPage();
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      try {
        await page.goto('http://127.0.0.1:3187');
        await page.waitForFunction(() => document.querySelector('.gpt-jt-root')?.dataset.motion === 'on');
        await page.waitForTimeout(1400);
        const samples = [];
        for (const selector of ['#how-it-works', '#top-nomad-standard']) {
          await page.locator(selector).evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY + 120, behavior: 'instant' }));
          await page.waitForTimeout(400);
          const measure = () => page.evaluate(() => {
            const process = document.querySelector('#how-it-works');
            const standard = document.querySelector('#top-nomad-standard');
            return { y: scrollY, processHeight: process.offsetHeight, standardTop: standard.getBoundingClientRect().top + scrollY, standardHeight: standard.offsetHeight };
          });
          const start = await measure();
          const resizes = [];
          for (const height of [766, 844, 766, 844]) {
            await page.setViewportSize({ width, height }); await page.waitForTimeout(380);
            resizes.push({ height, ...await measure() });
          }
          const client = await context.newCDPSession(page);
          const gestures = [];
          for (const direction of [1, -1]) {
            await page.evaluate(() => { window.gptScrollEvents = []; window.gptScrollListener = () => window.gptScrollEvents.push(scrollY); addEventListener('scroll', window.gptScrollListener); });
            const from = direction === 1 ? 650 : 180, to = direction === 1 ? 180 : 650;
            const before = await page.evaluate(() => scrollY);
            await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: width / 2, y: from }] });
            for (let step = 1; step <= 15; step++) {
              await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: width / 2, y: from + (to - from) * step / 15 }] });
              await page.waitForTimeout(24);
            }
            await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(350);
            const values = await page.evaluate(() => { removeEventListener('scroll', window.gptScrollListener); return window.gptScrollEvents; });
            const reversals = values.slice(1).filter((y, i) => direction === 1 ? y < values[i] - 2 : y > values[i] + 2);
            gestures.push({ direction, before, after: await page.evaluate(() => scrollY), reversals });
          }
          await client.detach();
          samples.push({ selector, start, resizes, gestures });
        }
        await page.locator('#how-it-works').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
        const picker = page.getByRole('group', { name: 'How it works steps' });
        const beforeCards = await page.locator('#how-it-works').evaluate(el => ({ h: el.offsetHeight, next: document.querySelector('#top-nomad-standard').getBoundingClientRect().top + scrollY }));
        await picker.getByRole('button', { name: 'The plan' }).click();
        await page.waitForTimeout(90);
        const transition = await page.locator('#gpt-process-step-2').evaluate(el => ({ opacity: getComputedStyle(el).opacity, duration: getComputedStyle(el).transitionDuration, y: scrollY }));
        await page.waitForTimeout(350);
        const afterCards = await page.locator('#how-it-works').evaluate(el => ({ h: el.offsetHeight, next: document.querySelector('#top-nomad-standard').getBoundingClientRect().top + scrollY }));
        const playback = await page.getByRole('button', { name: /(?:Pause|Play) process showcase/ }).count();
        const result = { width, samples, beforeCards, afterCards, transition, playback, errors };
        report.push(result); console.log(JSON.stringify(result));
        if (process.argv.includes('--assert')) {
          assert.equal(playback, 0);
          assert.deepEqual(errors, []);
          assert.equal(beforeCards.h, afterCards.h);
          assert.equal(beforeCards.next, afterCards.next);
          assert.notEqual(transition.duration, '0s');
          assert.ok(samples.every(s => s.resizes.every(r => Math.abs(r.y - s.start.y) < 3)), 'toolbar resize moved reading position');
          assert.ok(samples.every(s => s.resizes.every(r => Math.abs(r.standardTop - s.start.standardTop) < 3)), 'toolbar resize moved the next section');
          assert.ok(samples.every(s => s.gestures.every(g => !g.reversals.length && (g.direction === 1 ? g.after > g.before : g.after < g.before))), 'gesture reversed or stalled');
        }
      } finally { await context.close(); }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, process.argv.includes('--assert') ? 'gpt_process_scroll_after.json' : 'gpt_process_scroll_before.json'), JSON.stringify(report, null, 2));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
