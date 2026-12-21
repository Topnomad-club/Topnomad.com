const { chromium } = require('../../projects/topnomad/verify/node_modules/playwright');
const sharp = require('sharp');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const origin = process.env.GPT_MOBILE_URL || 'http://127.0.0.1:3181';
const report = [];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const [width, height] of [[372, 662], [390, 844], [430, 932], [1440, 900]]) {
      const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500 });
      await context.route('**/*', route => route.request().method() === 'POST' ? route.abort() : route.continue());
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin, { waitUntil: 'domcontentloaded' });
      const mobile = width < 500;
      await page.waitForSelector(mobile ? '[data-mobile-story="on"].gpt-jt-root' : '.gpt-jt-root[data-motion="on"]');
      await page.waitForSelector('[data-hold-start]');
      const frames = [];
      const scroll = async y => {
        await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(210);
      };
      const capture = async name => {
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        frames.push({ name, image: await page.screenshot() });
      };
      const track = await page.locator('.gpt-jt-track').evaluate(el => ({ top: scrollY + el.getBoundingClientRect().top, run: el.offsetHeight - el.querySelector('.gpt-jt-stage').offsetHeight }));
      if (mobile) {
        await scroll(track.top - height);
        await page.waitForFunction(() => [...document.querySelectorAll('.gpt-band-photo-mobile,.gpt-tour-image')].every(img => img.complete && img.naturalWidth), undefined, { timeout: 12000 });
      }
      for (const progress of mobile ? [.1, .16, .22, .28, .36, .41, .47, .52, .64, .72, .79, .64, .47, .27] : [.3, .49, .62, .82]) {
        await scroll(track.top + track.run * progress);
        await capture('journey ' + progress);
        if (mobile && progress >= .28 && progress <= .7) {
          const photoState = await page.locator('.gpt-jt-stage').evaluate(stage => [...stage.querySelectorAll('.gpt-band-photo-mobile,.gpt-tour-image')].filter(img => img.getClientRects().length && getComputedStyle(img).visibility === 'visible').every(img => img.complete && img.naturalWidth));
          assert(photoState, 'The visible journey and tour images are loaded');
        }
        if (mobile && progress === .47) {
          assert(await page.locator('.gpt-tours-copy').evaluate(el => Number(getComputedStyle(el).opacity) > .6));
          const covered = await page.locator('[data-there-frame]').evaluate(frame => {
            const aperture = frame.getBoundingClientRect();
            const photo = frame.querySelector('.gpt-band-photo-mobile').getBoundingClientRect();
            return photo.left <= aperture.left + 2 && photo.right >= aperture.right - 2 && photo.top <= aperture.top + 2 && photo.bottom >= aperture.bottom - 2;
          });
          assert(covered, 'The original photograph covers the expanding frame');
        }
      }
      if (mobile) {
        await page.locator('.gpt-hr').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top + 10, behavior: 'instant' }));
        await page.waitForTimeout(1000);
        await capture('people start');
        const reason = page.getByRole('button', { name: /going home/i });
        await reason.click();
        await page.waitForTimeout(900);
        assert.equal(await reason.getAttribute('aria-current'), 'true');
        await capture('people selection');
        await page.locator('.gpt-process').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top + 540, behavior: 'instant' }));
        await page.waitForTimeout(900);
        await capture('process');
        await page.locator('#campaign-spotlights').evaluate(el => scrollTo({ top: scrollY + el.getBoundingClientRect().top, behavior: 'instant' }));
        await page.waitForTimeout(900);
        const chooser = await page.getByText('Browse campaigns', { exact: true }).boundingBox();
        const prev = await page.getByRole('button', { name: /previous campaign/i }).boundingBox();
        assert(prev && chooser && prev.x >= chooser.x + chooser.width && Math.abs(prev.y - chooser.y) < 8);
        await page.getByRole('button', { name: 'Previous campaign', exact: true }).click();
        await page.waitForTimeout(1150);
        await capture('campaign');
        await page.goto(origin + '/campaigns', { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(900);
        assert(await page.getByRole('heading', { name: 'Trips worth making.' }).isVisible());
        await capture('trips');
        await page.goto(origin + '/plan', { waitUntil: 'domcontentloaded' });
        await page.getByText('Plan a complete trip', { exact: true }).click();
        const next = page.getByRole('button', { name: 'Continue' });
        await next.scrollIntoViewIfNeeded();
        assert((await next.boundingBox()).width >= width - 48);
        await capture('plan action');
        await next.click();
        await page.getByRole('combobox', { name: 'Where would you like to go?' }).waitFor();
      }
      const tile = { width: 186, height: Math.round(height / width * 186) };
      const columns = 4;
      const pixels = await Promise.all(frames.map((entry, i) => sharp(entry.image).resize(tile.width, tile.height).toBuffer().then(input => ({ input, left: (i % columns) * tile.width, top: Math.floor(i / columns) * tile.height }))));
      await sharp({ create: { width: tile.width * columns, height: Math.ceil(frames.length / columns) * tile.height, channels: 3, background: '#f6f3ed' } }).composite(pixels).png().toFile(path.join(__dirname, `gpt_story_review_${width}.png`));
      report.push({ width, height, frames: frames.map(entry => entry.name), errors });
      fs.writeFileSync(path.join(__dirname, 'gpt_story_review_report.json'), JSON.stringify(report, null, 2));
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
